import { isPureObject } from "./isPureObject"

export {
  isEmptyObject,
}

function isEmptyObject<T>(t: T) /*: t is EmptyObject*/ {
  if (!isPureObject(t))
    return false
  for (const _ in t)
    return false
  return true
}
