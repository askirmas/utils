import { Keys, Values } from "./uni.types"

export {
  set
}

const aliases = {
  "set": 2,
  // "add": 1,
} as const

// function set<F extends (arg0: any, arg1: any) => any, A extends Arg0<F> = Arg0<F>, B extends Arg1<F> = Arg1<F>>(fn: F, arg0: A, arg1: B): ReturnType<F>
// function set<M extends {set(arg0: any, arg1: any): any}, A extends Arg0<M["set"]> = Arg0<M["set"]>, B extends Arg1<M["set"]> = Arg1<M["set"]>>(v: M, key: A, value: B): B
// /** Vague in return */
// function set<S extends {add(arg0: any): any}, A extends Arg0<S["add"]> = Arg0<S["add"]>, B = any>(v: S, key: A, value: Exclude<B, falsy>): true
// function set<O extends AnyObject, A extends keyof O = keyof O, V extends O[A] = O[A]>(v: O, key: A, val: V): V
// function set(source: any, key: any, val: any) {
function set<
  T,
  K extends Keys<T> = Keys<T>,
  V extends Values<T, K> = Values<T, K>
>(source: T, key: K, val: V): V {  
  if (!source)
    //@ts-expect-error
    return

  if (
    typeof source !== "object"
    && typeof source !== "function"
  )
    //@ts-expect-error
    return

  for (const method in aliases) {
    //@ts-expect-error
    if (typeof source[method] === "function") {
      // if (aliases[method as keyof typeof aliases] === 1)
      //   //@ts-expect-error
      //   source[method](key)
      // else
        //@ts-expect-error
        source[method](key, val)

      return val
    }
  }

  if (
    val
    //@ts-expect-error
    && typeof source.add === "function"
  ) {
    //@ts-expect-error
    source.add(key)
    //@ts-expect-error
    return true
  }

  if (
    !val
    //@ts-expect-error
    && typeof source.delete === "function"
  ) {
    //@ts-expect-error
    source.delete(key)
    //@ts-expect-error
    return undefined
  }

  if (typeof source === "function") {
    //@ts-expect-error
    return source(key, val)
  }

  //@ts-expect-error
  return source[key] = val
}
