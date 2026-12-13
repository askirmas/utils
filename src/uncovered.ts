import { Require } from "./ts-utils.types"
import { Fn } from "./types/fn.types"

export {
  fallUncovered,
  isUncovered,
  makeUncovered,
  uncoveredCause,
  uncoveredGlobal
}

type Uncovered = {
  "_cause": any // TODO Redundant?
}

//@ts-expect-error For "cause" without override
class UncoveredError extends Error implements Require<Error, "cause"> {
}

const {create: $create} = Object

const uncoveredMap = new WeakMap<any, any>()
, proxyBase = {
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
, uncoveredGlobal = makeUncovered()
uncoveredMap.set(uncoveredGlobal, "Uncovered Global")

function makeUncovered(reason: string|Error = "Uncovered") {
  const obj = $create(proxyBase)
  // TODO Consider Wrap own error type like `Uncovered Origin`
  //@ts-expect-error
  , cause = Error(reason)

  // Redundant?
  obj._cause = cause

  const uncovered = new Proxy(nop, obj)

  uncoveredMap.set(uncovered, cause)

  return uncovered as never
}

function isUncovered<T>(arg: T): boolean {
  const is = uncoveredMap.has(arg)
  return is
}

function uncoveredCause<T>(arg: T) {
  const cause = uncoveredMap.get(arg)

  if (cause !== undefined)
    return cause

  return isUncovered(arg) || undefined
}

function fallUncovered<F extends Fn>(fn: F, fallFn: F): F {
  const fnWithFallback = function() {
    const res = fn.apply(undefined, arguments as any)
    , withFall = isUncovered(res) ? fallFn.apply(undefined, arguments as any) : res
    return withFall
  } as F

  return fnWithFallback
}

function throwError(this: Uncovered): any {
  throw new UncoveredError("Action with uncovered", {
    "cause": this._cause
  })

}

function nop() {}
