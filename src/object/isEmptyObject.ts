export {
  isEmptyObject,
}

const {
  getPrototypeOf: $getPrototypeOf,
} = Object

function isEmptyObject(t: object) {
  for (const _ in t)
    return false
  return $getPrototypeOf(t).constructor === Object
}
