import { Keys } from "./uni.types"

export {
  get
}

const aliases = {
  "get": 1,
  "has": (x: any) => x ? true as const : undefined,
 } as const

// function get<F extends (arg0: any) => any, A extends Arg0<F> = Arg0<F>>(fn: F, arg0: A): ReturnType<F>
// function get<M extends {get(arg0: any): any}, A extends Arg0<M["get"]> = Arg0<M["get"]>>(v: M, key: A): ReturnType<M["get"]>
// function get<S extends {has(arg0: any): any}, A extends Arg0<S["has"]> = Arg0<S["has"]>>(v: S, key: A): true|undefined
// function get<O extends AnyReadonlyObject, A extends keyof O = keyof O>(v: O, key: A): O[A]
// function get(other: any, key: any): never
// function get(source: any, key: any) {
function get<T, K extends Keys<T> = Keys<T>>(source: T, key: K) {
  if (!source)
    return

  if (
    typeof source !== "object"
    && typeof source !== "function"
  )
    return

  for (const method in aliases) {
    //@ts-expect-error
    if (typeof source[method] === "function") {
      //@ts-expect-error
      const res = source[method](key)
      , mapping = aliases[method as keyof typeof aliases]

      return typeof mapping === "function" ? mapping(res)
      : res
    }
  }

  if (typeof source === "function") {
    //@ts-expect-error
    return source(key)
  }

  //@ts-expect-error
  return source[key]
}
