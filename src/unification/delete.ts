import { KeysWr } from "./uni.types"

export {
  del
}

const {isArray: $isArray} = Array

// function del<S extends {delete(arg0: any): any}, A extends Arg0<S["delete"]> = Arg0<S["delete"]>>(v: S, key: A): ReturnType<S["delete"]>
// function del<O extends AnyObject, A extends keyof O = keyof O>(v: O, key: A): boolean
// function del(source: any, key: any) {
function del<T, K extends KeysWr<T> = KeysWr<T>>(source: T, key: K) {
  if (!source)
    return

  if (typeof source !== "object")
    return

  if (
    //@ts-expect-error
    typeof source.delete === "function"
  )
    //@ts-expect-error
    return source.delete(key) as T extends {delete(arg1: any): infer R} ? R : never

  //@ts-expect-error
  const resp = delete source[key]

  if ($isArray(source)) {
    if (key === source.length - 1)
      source.length--
  }

  return resp
}
