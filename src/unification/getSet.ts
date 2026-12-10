import type { AnyObject } from "../ts-utils.types"
import type { Arg0, Arg1 } from "../types/fn.types"
import { falsy } from "../types/primitive.types"

export {
  getSet
}

const {isArray: $isArray} = Array

// TODO Consider instead of delete
// const opDel = Symbol("delete")

function getSet<F extends (arg0: any) => any, A extends Arg0<F> = Arg0<F>>(fn: F, arg0: A): ReturnType<F>
function getSet<F extends (arg0: any, arg1: any) => any, A extends Arg0<F> = Arg0<F>, B extends Arg1<F> = Arg1<F>>(fn: F, arg0: A, arg1: B): ReturnType<F>

function getSet<M extends Map<any, any>, A extends Arg0<M["get"]> = Arg0<M["get"]>>(v: M, key: A): ReturnType<M["get"]>
function getSet<M extends {get(arg0: any): any}, A extends Arg0<M["get"]> = Arg0<M["get"]>>(v: M, key: A): ReturnType<M["get"]>
function getSet<M extends Map<any, any>, A extends Arg0<M["set"]> = Arg0<M["set"]>, B extends Arg1<M["set"]> = Arg1<M["set"]>>(v: M, key: A, value: B): B
function getSet<M extends {set(arg0: any, arg1: any): any}, A extends Arg0<M["set"]> = Arg0<M["set"]>, B extends Arg1<M["set"]> = Arg1<M["set"]>>(v: M, key: A, value: B): B

function getSet<S extends Set<any>, A extends Arg0<S["has"]> = Arg0<S["has"]>>(v: S, key: A): ReturnType<S["has"]>
function getSet<S extends {has(arg0: any): any}, A extends Arg0<S["has"]> = Arg0<S["has"]>>(v: S, key: A): Exclude<ReturnType<S["has"]>, falsy>|undefined
function getSet<S extends Set<any>, A extends Arg0<S["delete"]> = Arg0<S["delete"]>>(v: S, key: A, value: Exclude<falsy, undefined>): ReturnType<S["delete"]>
function getSet<S extends {delete(arg0: any): any}, A extends Arg0<S["delete"]> = Arg0<S["delete"]>>(v: S, value: Exclude<falsy, undefined>): ReturnType<S["delete"]>
/** Vague in return */
function getSet<S extends Set<any>, A extends Arg0<S["add"]> = Arg0<S["add"]>, B = any>(v: S, key: A, value: Exclude<B, falsy>): A
/** Vague in return */
function getSet<S extends {add(arg0: any): any}, A extends Arg0<S["add"]> = Arg0<S["add"]>, B = any>(v: S, key: A, value: Exclude<B, falsy>): true

function getSet<O extends AnyObject, A extends keyof O = keyof O>(v: O, key: A): O[A]
function getSet<O extends AnyObject, A extends keyof O = keyof O, V extends O[A] = O[A]>(v: O, key: A, val: V): V
function getSet(source: any, key: any, val?: any) {
  if (!source)
    return

  if (typeof source === "function")
    return val === undefined ? source(key)
    : source(key, val)

  if (typeof source !== "object")
    return

  if (
    source instanceof Map
    || val === undefined ? typeof source.get === "function"
    : val === null ? typeof source.delete === "function"
    : typeof source.set === "function"
  ) 
    return val === undefined
    ? source.get(key)
    : val === null ? (
      source.delete(key),
      undefined
    )
    : (
      source.set(key, val),
      val
    )

  // NB! `.has` and `.delete` are in Map also
  if (
    source instanceof Set
    ||
      val === undefined ? typeof source.has === "function"
      : !val ? typeof source.delete === "function"
      : typeof source.add === "function"
  )
    return val === undefined ? (source.has(key) || undefined)
    : !val ? (
      source.delete(key),
      undefined
    )
    : (
      source.add(key),
      true
    )

  if (val === undefined)
    return source[key]
  else if (val === null) {
    delete source[key]

    if ($isArray(source)) {
      if (key === source.length - 1)
        source.length--
    }

    return
  } else {
    return source[key] = val
  }
}
