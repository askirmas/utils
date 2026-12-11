import Ajv, { Options } from "ajv";
import { fullFormats } from "ajv-formats/dist/formats";
import ajvInstanceOf from "ajv-keywords/dist/definitions/instanceof";
import ajvTransform from "ajv-keywords/dist/definitions/transform";
import type {
  CompileKeywordFunc,
  DataValidateFunction
} from "ajv/dist/types";
import traverse from "json-schema-traverse";
import { trueFn } from "../fn";
import { trajectorySet } from "../trajectory";
import type {
  DeepReadonly,
  Dict,
  JsonSchema,
  Schema2Ts
} from "../ts-utils.types";
import type { Arg0, Arg1 } from "../types/fn.types";
import type { jsonPrimitive } from "../types/primitive.types";
import { includes } from "../unification/includes";

export {
  ajvOpts,
  pushErrors,
  validate,
  validateWithCoerce,
  validator,
  validatorWithCoerceTypes
};

const {assign: $assign} = Object
, {isArray: $isArray} = Array

function getConstructor(
  name: string
) {
  return name === "Date" ? Date
  : name === "ObjectId" ? require("mongodb").ObjectId
  : undefined
}

const compile$ts: CompileKeywordFunc = function compile$ts(
  schema,
  {"type": parentType},
  schemaIt
) {  
  // TODO consider Array for Set
  /* istanbul ignore next: Fallback */
  if (
    parentType
    && !includes(parentType, "object")
  )
    return trueFn

  const constructor = getConstructor(schema)

  if (!constructor)
    throw new Error(`$ts: unknown "${schema}"`)

  if (!schemaIt.opts.coerceTypes)
    return data => data instanceof constructor

  return function recoverClass(data, it) {
    if (data instanceof constructor)
      return true
    
    try {
      if (typeof data === "object")
        return false

      const replacement = it!.parentData[it!.parentDataProperty] = new constructor(data)

      return replacement instanceof constructor 
    } catch (e) {
      return false
    }
  }
}
, cleanUpCmd = "cleanupEmpty" as const
, cleanUpValidate: DataValidateFunction
//@ts-expect-error
= ((_schemaVal, dataVal, _schema, ctx) => {
  if (dataVal !== "")
    return true

  delete ctx!.parentData[ctx!.parentDataProperty]
  
  return true
}) as DataValidateFunction


const primitiveTypes =  ["boolean", "string", "number", "integer"] as const

const ajvOpts: Options = {
  "inlineRefs": true,
  "verbose": true,
  "allErrors": true,
  "strict": true,
  "strictSchema": true,
  // "validateSchema": true,
  "strictRequired": false,
  "allowUnionTypes": true,
  "coerceTypes": false,
  "useDefaults": true, // "empty",
  "allowMatchingProperties": true,
  // TODO Consider "allowDate"
  "formats": {
    ...fullFormats,
  },
  "keywords": [
    "bsonType",
    "identifier",
    "key",
    "sign",
    "queryable",
    "modifiable",
    "responseOnly",
    "internal",
    "virtual",
    "$limit",
    "$skip",
    "$sort",
    "$project",
    ajvInstanceOf(),
    ajvTransform(),
    {
      "keyword": "$ts",
      // "type": "string",
      "schemaType": "string",
      "metaSchema": {
        "type": "string"
      },
      "modifying": true,
      "compile": compile$ts
    },
    {
      "keyword": cleanUpCmd,
      "modifying": true,
      "errors": false,
      "schemaType": "boolean",
      "metaSchema": {
        "type": "boolean"
      },      
      "validate": cleanUpValidate
    }
  ]
}
, validator = new Ajv(ajvOpts)
, validatorWithCoerceTypes = new Ajv({
  ...ajvOpts,
  "removeAdditional": true,
  "coerceTypes": true
})

/** Mutates schema */
//@ts-expect-error
const validateWithCoerce: typeof validate = function() {
  const schema = injectCleanup(arguments[0])
  return validate(
    schema,
    arguments[1],
    arguments[2],
    validatorWithCoerceTypes,
  )
}

const cleanupInjected = Symbol("cleanup")

function injectCleanup(schema: any) {
  traverse(schema, {
    cb(schema, path, parent) {
      if (
        schema
        && typeof schema === "object"
        && !(cleanupInjected in schema)
        //@ts-expect-error
        && isCleanupAppliable(schema)
      ) {
        const wrapped = {"anyOf": [
          {"const": "", [cleanUpCmd]: true},
          schema
        ]}

        //@ts-expect-error
        schema[cleanupInjected] = true

        try {
          trajectorySet(parent, path, wrapped)
        } catch (e) /*istanbul ignore next*/ {
          debugger
          throw e
        }
      }
    }
  })

  return schema
}

function validate<Schema extends JsonSchema & Omit<Arg0<Ajv["validate"]>, "$async">> (
  schema: DeepReadonly<Schema>,
  data: Arg1<Ajv["validate"]>,
  errorOpts: Arg1<Ajv["errorsText"]> = undefined,
  ajvInstance = validator
): data is Schema2Ts<Schema> {
  if (ajvInstance.validate(schema, data))
    return true

  const errors = ajvInstance.errors!

  for (let e = errors?.length; e-->0;) {
    const error = errors[e]
    delete error.parentSchema
    // delete error.schema
  }

  throw $assign(Error(`400 ${ajvInstance.errorsText(errors, errorOpts)}`), {errors, "status": 400})
}

function pushErrors(
  store: Dict<Dict<{
    "ids": Set<string|number>
    "values"?: Set<jsonPrimitive>
  }>>,
  errors: Array<{
    "schemaPath": string
    "message": string
    "params"?: Dict
    "data"?: unknown
  }>,
  id: string|number,
  isSensitive?: (probe: jsonPrimitive) => boolean
) {
  const {length} = errors

  for (let e = 0; e < length; e++) {
    const {schemaPath, message, data, params} = errors[e]
    , path = schemaPath // TODO Consider ?.replace(/(\/)[0-9]+(\/|$)/g, "$1*$2")
    , schemaErr = store[path] ??= {}
    , errDetails = schemaErr[message!] ??= {} as typeof schemaErr[string]

    if (id !== undefined) {
      const ids = errDetails.ids = errDetails.ids ?? new Set()
      ids.add(id)
    }

    if (data !== undefined) {
      const values = errDetails.values = errDetails.values ?? new Set()
      , value = params?.additionalProperty as string
      ?? (
        data !== null && typeof data === "object" ? `[${data.constructor.name}]`
        : isSensitive?.(
          //@ts-expect-error Due to `unknown`
          data
        ) ? "<hidden>"
        : data
        
      )

      // TODO filter by some regex
      values.add(value as string)
    }
  }
}

function isCleanupAppliable(schema: JsonSchema) {
  const {type} = schema
  
  if (typeIs(type, "null"))
    return false

  if (typeIs(type, "string")) {
    if (!(schema.minLength! >= 1))
      return false
  }

  if (typeIs(type, primitiveTypes)) {
    return true
  }

  return false
}

/** has intersection */
function typeIs<S extends string>(
  type: undefined|S|readonly S[],
  probe: S|readonly S[]
) {
  if (!type)
    return false

  if (typeof type === "string") {
    return type === probe || $isArray(probe) && probe.includes(type)
  }

  if (typeof probe === "string")
    return type.includes(probe)

  //@ts expect-error
  const set: Set<S> = /*probe._set ||=*/ new Set(probe)

  for (let t = type.length; t-->0;)
    if (set.has(type[t]))
      return true

  return false
}
