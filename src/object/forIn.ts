import type { DictRO } from "../ts-utils.types"
import type { Nullable } from "../types/primitive.types"

export {
  forIn
}

/** `fn(...) === undefined` deletes corresponding */
function forIn<
  S extends DictRO,
  // Predicate won't work better i.e. `F extends <K extends keyof S>(value: S[K], key: K) => any>`
  F extends (value: S[keyof S], key: string & keyof S) => any,
  T extends {[k in keyof S]?: ReturnType<F>} = {},
>(
  source: Nullable<S>,
  fn: F,
  target = {} as T
) {
  if (!source)
    return target

  for (const key in source) {
    const value = fn(source[key], key)

    if (value !== undefined)
      target[key] = value
    else
      delete target[key]
  }

  return target
}
