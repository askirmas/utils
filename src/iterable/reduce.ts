import { uncoveredGlobal } from "../uncovered"

export {
  reduce
}

// TODO make configurable
const ALLOW_ARRAYLIKE = true

const {isArray: $isArray} = Array

function reduce<T, R>(source: T[], fn: (acc: R, item: T, i: number) => R, acc: R): R
function reduce<T, R>(source: ArrayLike<T>, fn: (acc: R, item: T, i: number) => R, acc: R): R
function reduce<T, R>(source: Iterable<T>, fn: (acc: R, item: T, i: number) => R, acc: R): R
function reduce<T, R>(source: AsyncIterable<T>, fn: (acc: R, item: T, i: number) => R, acc: R): Promise<R>
// Fallback
function reduce<T, R>(source: T, fn: (acc: R, item: T, i: number) => R, acc: R): R 
function reduce<T, R>(
  source: Iterable<T>|AsyncIterable<T>|ArrayLike<T>,
  fn: (acc: R, item: T, i: number) => R,
  acc: R
): R {
  let r: any = uncoveredGlobal
  if (source && typeof source === "object") {
    if (Symbol.asyncIterator in source)
      r = reduceAsync(source, fn, acc)
    else if ($isArray(source))
      r = reduceArrayLike(source, fn, acc)
    else if (Symbol.iterator in source)
      r = reduceIter(source, fn, acc)
    else if (ALLOW_ARRAYLIKE)
      r = reduceArrayLike(source, fn, acc)
  }

  if (r === uncoveredGlobal)
    return fn(acc, source as T, 0)

  return r as R
}

async function reduceAsync<T, R>(
  iterator: AsyncIterable<T>,
  fn: (acc: R, item: T, i: number) => R,
  acc: R
) {
  let i = 0

  // Need try-finally{close} ?
  for await (const item of iterator) {
    // Can be promise but for no reason actually
    acc = fn(acc, item, i)
    i++
  }

  return acc
}

function reduceIter<T, R>(
  iterator: Iterable<T>,
  fn: (acc: R, item: T, i: number) => R,
  acc: R
) {
  let i = 0
  for (const item of iterator) {
    acc = fn(acc, item, i)
    i++
  }

  return acc
}

function reduceArrayLike<T, R>(
  arr: ArrayLike<T>,
  fn: (acc: R, item: T, i: number) => R,
  acc: R
) {
  const {length} = arr

  if (typeof length !== "number")
    return uncoveredGlobal

  for (let i = 0; i < length; i++)
    acc = fn(acc, arr[i], i)
  return acc
}
