import { isPureObject } from "../object/isPureObject"
import type { Dict } from "../ts-utils.types"
import { isFrozen } from "./freeze"

export {
  copyArray,
  reuse,
  setInArray,
  setInAssoc,
  willChange
}

const {isArray: $isArray} = Array
, {getPrototypeOf: $getPrototypeOf} = Object

function reuse<T extends any[]>(source: any[]): T
function reuse<T extends Dict>(source: Dict): T
function reuse(source: any) {
  if (!isFrozen(source))
    return source

  const constructor = $getPrototypeOf(source).constructor
  return !constructor ? {} : new constructor()
}

function willChange<T>(source: T): T {
  if (
    // !cacheControl.USE_CACHE
    !isFrozen(source)
  )
    return source

  if ($isArray(source))
    return copyArray(source)

  if (isPureObject(source))
    return {...source} as T
  
  throw Error(`501 Not implemented: ${$getPrototypeOf(source).constructor}`)
}

function setInArray<T extends ArrayLike<any>>(source: T, index = source.length, value: T[number]) {
  if (index < 0)
    index = source.length + index
  if (index === null)
    index = source.length

  if (source[index] === value)
    return source

  const target = willChange(source)
  // @ts-expect-error Index signature in type 'ArrayLike<any>' only permits reading.
  target[index] = value
  return target
}

function setInAssoc<T extends Dict, k extends keyof T = keyof T>(source: T, key: k, value: T[k]) {
  if (source[key] === value)
    return source

  const target = willChange(source)
  target[key] = value
  return target
}

function copyArray<T extends any[]>(source: T) {
  return source.slice() as T
}
