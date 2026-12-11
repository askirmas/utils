export {
  reduce
}

function reduce<T, R>(source: ArrayLike<T>, fn: (acc: R, item: T, i: number) => R, acc: R): R
function reduce<T, R>(source: Iterable<T>, fn: (acc: R, item: T, i: number) => R, acc: R): R
function reduce<T, R>(source: AsyncIterable<T>, fn: (acc: R, item: T, i: number) => R, acc: R): Promise<R>
function reduce<T, R>(
  source: Iterable<T>|AsyncIterable<T>|ArrayLike<T>,
  fn: (acc: R, item: T, i: number) => R,
  acc: R
) {
  if (!source || typeof source !== "object") 
    return fn(acc, source, 0)

  if (Symbol.asyncIterator in source)
    return reduceAsync(source, fn, acc)

  if (Symbol.iterator in source)
    return reduceIter(source, fn, acc)

  return reduceArray(source, fn, acc)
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
    return acc
  for (let i = 0; i < length; i++)
    acc = fn(acc, arr[i], i)
  return acc
}
