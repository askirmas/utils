export {
  randomOf
}

function randomOf<T>(arr: readonly T[]) {
  const index = Math.floor(arr.length * Math.random())
  return arr[index]
}
