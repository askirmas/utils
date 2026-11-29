export {
  reparse,
}

function reparse<T>(source: T): T {
  return JSON.parse(JSON.stringify(source))
}
