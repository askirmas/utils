export {
  assignAsyncSymbol
}

type Wrap<T> = T & {
  [Symbol.asyncIterator](): T
}

function assignAsyncSymbol<T>(iter: T) {
  const wrapped = iter as Wrap<T>
  wrapped[Symbol.asyncIterator] = () => iter

  return wrapped
}
