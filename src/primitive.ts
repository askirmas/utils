import type { falsy, jsonPrimitive } from "./types/primitive.types";

export {
  isDefined,
  isNotNull,
  isNonNullable,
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

function isNonNullable<T>(x: T): x is Exclude<T, null|undefined> {
  return x !== undefined && x !== null
}

function isDefined<T>(x: T): x is Exclude<T, undefined> {
  return x !== undefined
}

function isNull(x: any): x is null {
  return x === null
}

function isNotNull<T>(x: T): x is Exclude<T, null> {
  return x !== null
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
