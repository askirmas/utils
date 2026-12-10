export {
  arrayAt
}

function arrayAt<T>(
  arr: undefined|null|T[],
  index: number,
  val?: undefined|null|T
) {
  if (!arr)
    return

  const {length} = arr

  if (index < 0)
    index = length + index

  if (val === undefined)
    return arr[index]

  if (val === null) {
    if (index === length - 1)
      arr.length-- 
    else
      delete arr[index]
    return undefined
  }

  return arr[index] = val
}
