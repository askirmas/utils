import { KeywordDefinition } from "ajv";
import { DataValidateFunction } from "ajv/dist/types";
import traverse from "json-schema-traverse";
import { trajectorySet } from "../trajectory";
import { JsonSchema } from "../ts-utils.types";
import { primitiveTypes } from "./consts";
import { typeIs } from "./typeIs";

export {
  cleanupKeyDef,
  injectCleanup
};

const cleanUpCmd = "cleanupEmpty" as const
, cleanUpValidate: DataValidateFunction
//@ts-expect-error
= function cleanUpValidate(_schemaVal, dataVal, _schema, ctx) {
  if (dataVal !== "")
    return true

  delete ctx!.parentData[ctx!.parentDataProperty]
  
  return true
} as DataValidateFunction
, cleanupKeyDef: KeywordDefinition = {
  "keyword": cleanUpCmd,
  "modifying": true,
  "errors": false,
  "schemaType": "boolean",
  "metaSchema": {
    "type": "boolean"
  },      
  "validate": cleanUpValidate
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
