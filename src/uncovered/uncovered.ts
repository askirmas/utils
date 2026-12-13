import { Require } from "../ts-utils.types"
import { Fn } from "../types/fn.types"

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

type ToInter<T extends any[]> = T extends never [] ? any
: T extends [infer T1] ? T1
: T extends [infer T1, ...infer Etc] ? T1 & ToInter<Etc>
: never

type ToFn<T> = T extends Fn ? T : (() => T)

type ToFns<T extends any[]> = T extends never [] ? never
: T extends [infer T1] ? [ToFn<T1>]
: T extends [infer T1, ...infer Etc] ? [ToFn<T1>, ...ToFns<Etc>]
: never

// function fallUncovered<F1 extends Fn, F2 extends Fn>(fn: F1, fallFn: F2): F1&F2&((...args: Parameters<F1>|Parameters<F2>) => ReturnType<F1>|ReturnType<F2>)
// function fallUncovered<Fns extends Fn[]>(...fns: Fns): ToInter<Fns> & ((...args: Parameters<Fns[number]>) => ReturnType<Fns[number]>)
function fallUncovered<Args extends any[]>(...fns: Args): ToInter<ToFns<Args>> & ((...args: Parameters<ToFns<Args>[number]>) => ReturnType<ToFns<Args>[number]>)
function fallUncovered() {
  const fns = arguments
  , {length} = fns

  const fnWithFallback = function() {
    let last = undefined
    for (let f = 0; f < length; f++) {
      const fn = fns[f]
      , res = typeof fn === "function" ? fn.apply(undefined, arguments)
      : fn
      
      if (isUncovered(res)) {
        last = res
        continue
      }

      return res
    }

    return last
  } as any

  return fnWithFallback
}

function throwError(this: Uncovered): any {
  throw new UncoveredError("Action with uncovered", {
    "cause": this._cause
  })
}

function nop() {}
