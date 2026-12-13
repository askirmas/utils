import { isJsonPrimitive } from "../primitive"
import { Require } from "../ts-utils.types"
import { uncoveredMap } from "./uncovered_core"
import { UncoveredError } from "./uncovered_error"

export {
  makeUncovered
}

type Uncovered = {
  "_cause": any // TODO Redundant?
}

const {create: $create} = Object

const proxyBase = {
  "_cause": undefined as any,
  get(this: any, _: unknown, prop) {
    return prop === "then" ? undefined
    : throwError.call(this)
  },
  apply: throwError,
  construct: throwError,
  defineProperty: throwError,
  deleteProperty: throwError,
  getOwnPropertyDescriptor: throwError,
  getPrototypeOf: throwError,
  has: throwError,
  isExtensible: throwError,
  ownKeys: throwError,
  preventExtensions: throwError,
  set: throwError,
  setPrototypeOf: throwError,
} satisfies Require<ProxyHandler<{}>> & Uncovered

function makeUncovered(reason: string|Error = "Uncovered") {
  const obj = $create(proxyBase)
  // TODO Consider Wrap own error type like `Uncovered Origin`
  , cause = reason instanceof Error ? reason
  : isJsonPrimitive(reason) ? Error(reason)
  : Error("Uncovered", {"cause": reason})

  // Redundant?
  obj._cause = cause

  const uncovered = new Proxy(uncoveredBase, obj)

  uncoveredMap.set(uncovered, cause)

  return uncovered as never
}

function throwError(this: Uncovered): any {
  throw new UncoveredError("Action with uncovered", {
    "cause": this._cause
  })
}

function uncoveredBase() {}
