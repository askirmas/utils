import { Fn } from "../types/fn.types"
import { isUncovered } from "./uncovered_is"

export {
  fallbackUncovered
}

function fallbackUncovered<Fns extends Fn[]>(...fns: Fns)
: ToInter<Fns> & ((...args: Parameters<Fns[number]>) => ReturnType<Fns[number]>)
function fallbackUncovered<Args extends any[]>(
  ...fns: Args //& FnExcepLast<Args>
): ToInter<ToFns<Args>>
& ((...args: Parameters<ToFns<Args>[number]>) => ReturnType<ToFns<Args>[number]>)
function fallbackUncovered() {
  const fns = arguments
  , {length} = fns

  const fnWithFallback = function() {
    let lastUncovered = undefined
    for (let f = 0; f < length; f++) {
      const fn = fns[f]
      , res = typeof fn === "function" ? fn.apply(undefined, arguments)
      : fn
      
      if (isUncovered(res)) {
        lastUncovered = res
        continue
      }

      return res
    }

    return lastUncovered
  } as any

  return fnWithFallback
}

// type FnExcepLast<T extends any[]> = T extends never[] ? never
// : T extends [infer T1] ? T1
// : T extends [infer T1, ...infer Etc] ? (
//   T1 extends Fn ? T1 & ToInter<Etc> : never
// )
// : never

type ToInter<T extends any[]> = T extends never[] ? any
: T extends [infer T1] ? T1
: T extends [infer T1, ...infer Etc] ? T1 & ToInter<Etc>
: never

type ToFn<T> = T extends Fn ? T : (() => T)

type ToFns<T extends any[]> = T extends never [] ? never
: T extends [infer T1] ? [ToFn<T1>]
: T extends [infer T1, ...infer Etc] ? [ToFn<T1>, ...ToFns<Etc>]
: never
