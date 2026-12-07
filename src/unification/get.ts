import type { AnyObject } from "../ts-utils.types"
import type { Arg0 } from "../types/fn.types"

export {
  get
}

function get<F extends (arg0: any) => any, A extends Arg0<F> = Arg0<F>>(v: F, key: A): ReturnType<F>
function get<M extends Map<any, any>, A extends Arg0<M["get"]> = Arg0<M["get"]>>(v: M, key: A): ReturnType<M["get"]>
function get<M extends {get(arg0: any): any}, A extends Arg0<M["get"]> = Arg0<M["get"]>>(v: M, key: A): ReturnType<M["get"]>
function get<S extends Set<any>, A extends Arg0<S["has"]> = Arg0<S["has"]>>(v: S, key: A): ReturnType<S["has"]>
function get<S extends {has(arg0: any): any}, A extends Arg0<S["has"]> = Arg0<S["has"]>>(v: S, key: A): ReturnType<S["has"]>
function get<O extends AnyObject, A extends keyof O = keyof O>(v: O, key: A): O[A]
function get(source: any, argKey: any) {
  if (!source)
    return

  if (typeof source === "function")
    return source(argKey)

  if (typeof source !== "object")
    return

  if (
    source instanceof Map
    || typeof source.get === "function"
  ) 
    return source.get(argKey)

  // NB! `.has` is in Map also
  if (
    source instanceof Set
    || typeof source.has === "function"
  )
    return source.has(argKey)

  return source[argKey]
}
