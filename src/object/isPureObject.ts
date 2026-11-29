import type { ExtractObject } from "../ts-utils.types"

export {
  isPureObject
}

const {
  getPrototypeOf: $getPrototypeOf,
} = Object

function isPureObject<T>(source: T): source is ExtractObject<T> {
  return source !== null
  && typeof source === "object"
  // Better than is array - same used in `isEmptyObject`
  && $getPrototypeOf(source).constructor === Object
}
