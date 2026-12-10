export {
  randomOf
}

const {
  floor,
  random,
} = Math

function randomOf<T>(arr: readonly T[]) {
  const index = floor(arr.length * random())
  return arr[index]
}
