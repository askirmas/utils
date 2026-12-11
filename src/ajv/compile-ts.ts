import type {
  CompileKeywordFunc,
  KeywordDefinition
} from "ajv/dist/types";
import { trueFn } from "../fn";
import { includes } from "../unification/includes";

export {
  compileTsKeyDef
};

const tsCmd = "$ts" as const

// TODO Make externally configurable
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
    throw new Error(`${tsCmd}: unknown "${schema}"`)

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

const compileTsKeyDef: KeywordDefinition = {
  "keyword": tsCmd,
  // "type": "string",
  "schemaType": "string",
  "metaSchema": {
    "type": "string"
  },
  "modifying": true,
  "compile": compile$ts
}
