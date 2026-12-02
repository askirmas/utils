import type { ExtractObject } from "../ts-utils.types"

export {
  isPureObject
}

const {
  getPrototypeOf: $getPrototypeOf,
} = Object

function isPureObject<T>(source: T): source is ExtractObject<T> {
  if (!source || typeof source !== "object")
    return false

  const proto = $getPrototypeOf(source)
  if (!proto)
    return true
  const {constructor} = proto

  return constructor === Object
  || constructor === null
}
