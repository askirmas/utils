import { reduce } from "../array/reduce"
import type { Arg0 } from "../ts-utils.types"

export {
  toArray
}

function toArray<T>(
  iterator: Arg0<typeof reduce<T, any>>
) {
  return reduce(iterator, (arr, item) => {
    arr.push(item)
    return arr
  }, [] as T[])
}
