import type { Dict } from "../ts-utils.types"
import type { Nullable } from "../types/primitive.types"

export {
  forIn,
}

function forIn<
  S extends Dict,
  // Predicate won't work better i.e. `F extends <K extends keyof S>(value: S[K], key: K) => any>`
  F extends (value: S[keyof S], key: string & keyof S) => any
>(
  source: Nullable<S>,
  fn: F,
  target = {} as Record<keyof S, ReturnType<F>>
) {
  if (!source)
    return target

  for (const key in source) {
    const value = fn(source[key], key)

    if (value !== undefined)
      target[key] = value
    else if (target === source)
      delete target[key]
  }

  return target
}
