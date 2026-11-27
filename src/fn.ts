import type { falsy, Fn } from "./ts-utils.types";

const {defineProperty} = Object

export {
  deanon,
  idfn,
  invoke,
  isDefined,
  isNotNull,
  isNull,
  isTruthy,
  nop,
  nop2,
  nopPromise,
  pipe,
  renameFn,
  trueFn
};

function renameFn<F extends Fn>(name: string, fn: F) {
  // https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Function/name#inferred_function_names
  return defineProperty(fn, "name", {
    "value": name
  })
}

function deanon<F extends Fn>(name: string, fn: F) {
  return fn.name ? fn : renameFn(name, fn)
}

function nop(...args: any[]): never|undefined
function nop() {}

/** Identical function */
function idfn<T>(source: T) {return source}


/** @example
 * ```typescript
 * const: number[] = [undefined, 1].filter(isTruthy)
 * ```
 */
// TODO move to primitive
function isTruthy<T>(x: T): x is Exclude<T, falsy> {
  return !!x
}

// TODO move to primitive
function isDefined<T>(source: T): source is Exclude<T, undefined> {
  return source !== undefined
}

// TODO move to primitive
function isNull(source: any): source is null {
  return source === null
}

// TODO move to primitive
function isNotNull<T>(source: T): source is Exclude<T, null> {
  return source !== null
}

function nop2() {
  return nop
}

function trueFn() {
  return true
}

function nopPromise(...args: any[]): Promise<never|undefined>
async function nopPromise() {}

function pipe<A, R>(value: A, fn1: (v: A) => R): R 
function pipe<A, V1, R>(value: A, fn1: (v: A) => V1, fn2: (v: V1) => R): R 
function pipe<A, V1, V2, R>(value: A, fn1: (v: A) => V1, fn2: (v: V1) => V2, fn3: (v: V2) => R): R 
function pipe<A, R>(value: A, fn1: (v: A) => any, ...fns: [...Array<(v: any) => any>, (v: unknown) => R]): R 
function pipe() {
  const {length} = arguments
  let value = arguments[0]

  for (let a = 1; a < length; a++)
    value = arguments[a](value)

  return value
}

function invoke<T>(fn: () => T): T {
  return fn()
}
