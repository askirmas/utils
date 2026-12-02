import type { Fn } from "../types/fn.types"

export {
  fill,
}

function fill<T>(length: number, producer: (index: number, arr: T[]) => T): T[]
function fill<T>(length: number, filler: Exclude<T, Fn>): Exclude<T, Fn>[]
function fill<T>(length: number, filling: T): Array<
  Exclude<T, Fn> 
  | (T extends (i: number, arr: Array<infer R>) => infer R ? R : never)
> 
function fill<T>(length: number, producer: T & (
  Exclude<T, Fn> 
  | (T extends (i: number, arr: Array<infer R>) => infer R ? (i: number, arr: R[]) => R : never)
)): Array<
  Exclude<T, Fn> 
  | (T extends (i: number, arr: Array<infer R>) => infer R ? R : never)
> {
  if (typeof producer !== "function")
    return new Array(length).fill(producer)

  const array = new Array()

  for (let i = 0; i < length; i++)
    //@ts-expect-error
    array[i] = producer(i, array)

  return array
}
