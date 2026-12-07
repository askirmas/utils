import { reduce } from "../array/reduce"
import type { Arg0 } from "../types/fn.types"

export {
  toArray
}

function toArray<T>(
  iterator: Arg0<typeof reduce<T, any>>, 
  target = [] as T[]
) {
  return reduce(
    iterator,
    (arr, item) => {
      arr.push(item)
      return arr
    },
    target
  )
}
