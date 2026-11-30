
export {
  isEmptyObject,
}

const {
  getPrototypeOf: $getPrototypeOf,
} = Object

function isEmptyObject<T>(t: T) /*: t is EmptyObject*/ {
  for (const _ in t)
    return false
  return $getPrototypeOf(t).constructor === Object
}
