import { reduce } from "./reduce"

export {
  toArray
}

function toArray<T>(source: ArrayLike<T>, target?: T[]): T[]
function toArray<T>(source: Iterable<T>, target?: T[]): T[]
//@ts-expect-error no idea why
function toArray<T>(source: AsyncIterable<T>, target?: T[]): Promise<T[]>
function toArray<T>(
  iterator: any,
  target = [] as T[]
) {
  return reduce<T, T[]>(
    iterator,
    (arr, item) => {
      arr.push(item)
      return arr
    },
    target
  )
}
