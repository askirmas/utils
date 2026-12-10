import type { AnyObject } from "../ts-utils.types"
import type { Arg0, Arg1 } from "../types/fn.types"
import { falsy } from "../types/primitive.types"

export {
  getDef,
  getSet
}

const {isArray: $isArray} = Array

// TODO Consider instead of delete
// const opDel = Symbol("delete")

type GetterInterface = {
  getFn<F extends (arg0: any) => any, A extends Arg0<F> = Arg0<F>>(fn: F, arg0: A): ReturnType<F>
  getFn<F extends (arg0: any, arg1: any) => any, A extends Arg0<F> = Arg0<F>, B extends Arg1<F> = Arg1<F>>(fn: F, arg0: A, arg1: B): ReturnType<F>

  getFn<M extends Map<any, any>, A extends Arg0<M["get"]> = Arg0<M["get"]>>(v: M, key: A): ReturnType<M["get"]>
  getFn<M extends {get(arg0: any): any}, A extends Arg0<M["get"]> = Arg0<M["get"]>>(v: M, key: A): ReturnType<M["get"]>
  getFn<M extends Map<any, any>, A extends Arg0<M["set"]> = Arg0<M["set"]>, B extends Arg1<M["set"]> = Arg1<M["set"]>>(v: M, key: A, value: B): B
  getFn<M extends {set(arg0: any, arg1: any): any}, A extends Arg0<M["set"]> = Arg0<M["set"]>, B extends Arg1<M["set"]> = Arg1<M["set"]>>(v: M, key: A, value: B): B

  getFn<S extends Set<any>, A extends Arg0<S["has"]> = Arg0<S["has"]>>(v: S, key: A): ReturnType<S["has"]>
  getFn<S extends {has(arg0: any): any}, A extends Arg0<S["has"]> = Arg0<S["has"]>>(v: S, key: A): Exclude<ReturnType<S["has"]>, falsy>|undefined
  getFn<S extends Set<any>, A extends Arg0<S["delete"]> = Arg0<S["delete"]>>(v: S, key: A, value: Exclude<falsy, undefined>): ReturnType<S["delete"]>
  getFn<S extends {delete(arg0: any): any}, A extends Arg0<S["delete"]> = Arg0<S["delete"]>>(v: S, value: Exclude<falsy, undefined>): ReturnType<S["delete"]>
  /** Vague in return */
  getFn<S extends Set<any>, A extends Arg0<S["add"]> = Arg0<S["add"]>, B = any>(v: S, key: A, value: Exclude<B, falsy>): A
  /** Vague in return */
  getFn<S extends {add(arg0: any): any}, A extends Arg0<S["add"]> = Arg0<S["add"]>, B = any>(v: S, key: A, value: Exclude<B, falsy>): true

  getFn<O extends AnyObject, A extends keyof O = keyof O>(v: O, key: A): O[A]
  getFn<O extends AnyObject, A extends keyof O = keyof O, V extends O[A] = O[A]>(v: O, key: A, val: V): V
}

const getSet: GetterInterface["getFn"] = function getSet(source: any, key: any, val?: any) {
  return getter(source, key, val)
}
, getDef: GetterInterface["getFn"] = function getDef(source: any, key: any, def?: any) {
  return getter(source, key, undefined, def)
}

function getter(source: any, key: any, val?: any, def?: any) {
  if (!source)
    return

  if (typeof source === "function") {
    return val === undefined ? source(key)
    : source(key, val)
  }

  if (typeof source !== "object")
    return

  if (
    source instanceof Map
    || source instanceof Set
    || val === undefined ? (
      typeof source.get === "function"
      || typeof source.has === "function"
    )
    : val === null ? typeof source.delete === "function"
    : (
      typeof source.set === "function"
      || typeof source.add === "function"
    )
  ) {
    if (val === undefined) {
      let cur
      if (typeof source.get === "function") 
        cur = source.get(key)
      else
        cur = source.has(key) || undefined

      if (cur !== undefined)
        return cur

      val = typeof def === "function" ? def(key)
      : def
      // TODO not covered?!
      if (val === null)
        val = undefined

      if (val === undefined)
        return undefined
    }

    if (val === null) {
      source.delete(key)
      return undefined
    }

    if (typeof source.set === "function") {
      source.set(key, val)
      return val
    } else {
      if (val) {
        source.add(key)
        return true
      } else {
        source.delete(key)
        return
      }
    }
  }

  if (val === undefined) {
    const cur = source[key]
    if (cur !== undefined)
      return cur
    val = typeof def === "function" ? def(key)
    : def
    // TODO not covered?!
    if (val === null)
      val = undefined
    if (val === undefined)
      return undefined
    return source[key] = val
  }

  if (val === null) {
    delete source[key]

    if ($isArray(source)) {
      if (key === source.length - 1)
        source.length--
    }

    return
  }

  return source[key] = val
}
