export {
  reduce
}

async function reduce<T, R>(
  iterator: Iterable<T>|AsyncIterable<T>,
  fn: (acc: R, item: T, i: number) => R,
  acc: R
) {
  let i = 0
  for await (const item of iterator) {
    acc = fn(acc, item, i)
    i++
  }

  return acc
}
