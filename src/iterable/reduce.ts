export {
  reduce
}

const unknown: unique symbol = Symbol("unknown")

function reduce<T, R>(source: ArrayLike<T>, fn: (acc: R, item: T, i: number) => R, acc: R): R
function reduce<T, R>(source: Iterable<T>, fn: (acc: R, item: T, i: number) => R, acc: R): R
function reduce<T, R>(source: AsyncIterable<T>, fn: (acc: R, item: T, i: number) => R, acc: R): Promise<R>
/** @deprecated Fallback */
function reduce<T, R>(source: T, fn: (acc: R, item: T, i: number) => R, acc: R): R 
function reduce<T, R>(
  source: Iterable<T>|AsyncIterable<T>|ArrayLike<T>,
  fn: (acc: R, item: T, i: number) => R,
  acc: R
): R {
  let r: any = unknown
  if (source && typeof source === "object") {
    if (Symbol.asyncIterator in source)
      r = reduceAsync(source, fn, acc)

    else if (Symbol.iterator in source)
      r = reduceIter(source, fn, acc)
    else
      r = reduceArray(source, fn, acc)
  }

  if (r === unknown)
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

function reduceArray<T, R>(
  arr: ArrayLike<T>,
  fn: (acc: R, item: T, i: number) => R,
  acc: R
) {
  const {length} = arr

  if (!length)
    return unknown

  for (let i = 0; i < length; i++)
    acc = fn(acc, arr[i], i)
  return acc
}
