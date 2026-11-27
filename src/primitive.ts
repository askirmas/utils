import type { falsy, primitive } from "./ts-utils.types";

export {
  isDefined,
  isNotNull,
  isNull,
  isTruthy,
  isPrimitive
};

/** @example
 * ```typescript
 * const: number[] = [undefined, 1].filter(isTruthy)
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

/** Json primitive */
function isPrimitive<T>(x: T): x is Extract<T, primitive> {
  if (
    !x
  )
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
