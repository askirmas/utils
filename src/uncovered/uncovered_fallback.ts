import { Fn } from "../types/fn.types"
import { isUncovered } from "./uncovered"

export {
  fallbackUncovered
}

// function fallUncovered<F1 extends Fn, F2 extends Fn>(fn: F1, fallFn: F2): F1&F2&((...args: Parameters<F1>|Parameters<F2>) => ReturnType<F1>|ReturnType<F2>)
// function fallUncovered<Fns extends Fn[]>(...fns: Fns): ToInter<Fns> & ((...args: Parameters<Fns[number]>) => ReturnType<Fns[number]>)
function fallbackUncovered<Args extends any[]>(...fns: Args): ToInter<ToFns<Args>> & ((...args: Parameters<ToFns<Args>[number]>) => ReturnType<ToFns<Args>[number]>)
function fallbackUncovered() {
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

type ToInter<T extends any[]> = T extends never [] ? any
: T extends [infer T1] ? T1
: T extends [infer T1, ...infer Etc] ? T1 & ToInter<Etc>
: never

type ToFn<T> = T extends Fn ? T : (() => T)

type ToFns<T extends any[]> = T extends never [] ? never
: T extends [infer T1] ? [ToFn<T1>]
: T extends [infer T1, ...infer Etc] ? [ToFn<T1>, ...ToFns<Etc>]
: never
