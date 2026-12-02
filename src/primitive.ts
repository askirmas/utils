import type { falsy, jsonPrimitive } from "./types/primitive.types";

export {
  isDefined,
  isNotNull,
  isNull,
  isTruthy,
  isJsonPrimitive
};

/**
 * @example
 * ```typescript
 * const arr: number[] = [undefined, 1].filter(isTruthy)
 * ```
 */

function isTruthy<T>(x: T): x is Exclude<T, falsy> {
  return !!x
}

function isDefined<T>(source: T): source is Exclude<T, undefined> {
  return source !== undefined
}

function isNull(source: any): source is null {
  return source === null
}

function isNotNull<T>(source: T): source is Exclude<T, null> {
  return source !== null
}

function isJsonPrimitive<T>(x: T): x is Extract<T, jsonPrimitive> {
  if (x === null)
    return true

  const $type = typeof x
  if (
    $type === "string"
    || $type === "number"
    || $type === "boolean"
  ) 
    return true

  return false
}
