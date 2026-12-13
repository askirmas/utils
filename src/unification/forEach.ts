import { isPureObject } from "../object/isPureObject"
import type { Dict, Itered } from "../ts-utils.types"

export {
  forEach
}

const {isArray: $isArray} = Array

/** @deprecated too similar to reduce() */
function forEach<S extends any[]>(
  source: S,
  cb: (item: Itered<S>, k: number, self: S) => unknown
): S
function forEach<S extends Iterable<any>>(
  source: S,
  cb: (item: Itered<S>, k: number, self?: S) => unknown
): S
function forEach<S extends Dict>(
  source: S,
  cb: <k extends keyof S>(item: S[k], key: k, self: S) => unknown
): S
function forEach<S>(
  source: S,
  cb: (item: S, key: 0, self: S) => unknown
): S
function forEach<T>(
  source: Iterable<T>|Dict<T>,
  cb: (item: T, k: any, self: any) => unknown
) {
  if (!source || typeof source !== "object") {
    cb(source, 0, source)
    return source
  }

  if ($isArray(source)) {
    const last = source.length - 1
    for (let s = 0; s <= last; s++)
      cb(source[s], s, source)
  } else if (Symbol.iterator in source) {
    let s = 0
    for (const item of source) {
      cb(item, s, source)
      s++
    }
  } else if (isPureObject(source)){
    for (const key in source) 
      cb(source[key], key, source)
  }

  return source
}
