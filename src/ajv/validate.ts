import Ajv, { Options } from "ajv";
import { fullFormats } from "ajv-formats/dist/formats";
import ajvInstanceOf from "ajv-keywords/dist/definitions/instanceof";
import ajvTransform from "ajv-keywords/dist/definitions/transform";
import type {
  DeepReadonly,
  Dict,
  JsonSchema,
  Schema2Ts
} from "../ts-utils.types";
import type { Arg0, Arg1 } from "../types/fn.types";
import type { jsonPrimitive } from "../types/primitive.types";
import { cleanupKeyDef, injectCleanup } from "./cleanupEmpty";
import { compileTsKeyDef } from "./compile-ts";

export {
  ajvOpts,
  pushErrors,
  validate,
  validateWithCoerce,
  validator,
  validatorWithCoerceTypes
};

const {assign: $assign} = Object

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
    compileTsKeyDef,
    cleanupKeyDef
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
