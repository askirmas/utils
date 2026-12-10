import type { AnyObject } from "../ts-utils.types"
import type { Arg0 } from "../types/fn.types"

export {
  has
}

function has<S extends {has(arg0: any): any}, A extends Arg0<S["has"]> = Arg0<S["has"]>>(v: S, key: A): ReturnType<S["has"]>
function has<O extends AnyObject, A extends keyof O = keyof O>(v: O, key: A): boolean
function has(source: any, key: any) {
  if (!source)
    return

  if (typeof source !== "object")
    return

  if (
    typeof source.has === "function"
  )
    return source.has(key)

  return key in source
}
