import { isPureObject } from "./isPureObject";

export {
  shallowCopy,
  shallowCopyItems
};

const {isArray: $isArray} = Array
, {assign: $assign} = Object

function shallowCopyItems<T>(
  source: T,
  target?: T
) {
  if (source === null || typeof source !== "object")
    return source

  if ($isArray(source)) {
    target ||= [] as T
    const targ = target as Extract<T, any[]>

    const {length} = source
    , {"length": start} = targ

    for (let s = 0; s < length; s++) 
      targ[s + start] = shallowCopy(source[s])

    return targ
  }
  
  //@ts-expect-error
  return shallowCopy(source, target)
}

function shallowCopy<
  S extends {readonly [k: string]: any},
  T extends S = S
>(
  source: S,
  target?: T,
): {-readonly [k in keyof S]: S[k]} & Omit<T, keyof S>
function shallowCopy<
  S extends readonly any[],
  T extends S = S,
>(
  source: S,
  target?: T,
): [...T, ...S]
function shallowCopy<T>(
  source: T,
  target?: T
) {
  if (source === null || typeof source !== "object")
    return source
  
  if (isPureObject(source)) {
    if (!target)
      return {...source}
    else 
      return $assign(target, source)
  }

  if ($isArray(source)) {
    if (!target)
      return source.slice()
    else {
      const targ = target as Extract<T, any[]>
      targ.splice(
        targ.length,
        0,
        ...source,
      )
      return targ
    }
  }

  throw Error("501 Not implemented")
}
