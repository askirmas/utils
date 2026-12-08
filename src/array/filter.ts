export {
  filter,
}

function filter<T, S extends T>(
  arr: T[], 
  predicate: (value: T, index: number, array: T[]) => value is S,
): S[]
function filter<T>(
  arr: T[],
  predicate: (value: T, index: number, array: T[]) => boolean,
): T[]
function filter<T>(
  arr: T[],
  predicate: (value: T, index: number, array: T[]) => boolean,
) {
  const {length} = arr
  let p = 0

  for (let i = 0; i < length; i++) {
    const cur = arr[i]
    if (!predicate(cur, i, arr))
      continue

    if (i === p) {
      p++
      continue
    }

    arr[p] = cur
    p++
  }

  arr.length = p

  return arr
}
