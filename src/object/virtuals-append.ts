import type { AnyObject } from "../ts-utils.types"
import type { Arg2, Fn } from "../types/fn.types"
import type { falsy } from "../types/primitive.types"


export {
  appendVirtual, appendVirtuals
}

const {defineProperty: $defineProperty} = Object

const lock = Symbol("lock")

type DescBase = {
  configurable?: boolean;
  enumerable?: boolean;
  writable?: boolean;
}

const defaultDesc = {
  "enumerable": true,
  "configurable": true       
}

type Desc<T, V = any> = DescBase
& (
  {
    get(this: T): V
    set?(this: T, v: V): unknown
    "value"?: never
  } | {
    get?: never
    set?: never
    "value": V    
  }
)

function appendVirtuals<
  T extends AnyObject,
  D extends {
    [k in string & keyof T]?: Arg2<typeof appendVirtual<T, k>>
  } = {[k in string & keyof T]?: Arg2<typeof appendVirtual<T, k>>}
>(
  base: Partial<T>,
  descriptions: D,
  common: falsy|true|DescBase = defaultDesc
) {
  if (!(lock in base)) {
    $defineProperty(base, lock, {
      "writable": true,
      "value": undefined
    })
  }

  const commonDesc = !common ? undefined
  : common === true ? defaultDesc
  : common

  // Somehow $defineProperties is slower
  for (const k in descriptions) {
    const desc = descriptions[k]
    if (!desc)
      continue

    const key = k as string & Extract<keyof D, keyof T>
    appendVirtual(
      base,
      key,
      //@ts-expect-error
      !commonDesc ? desc : {...commonDesc, ...desc}
    )
  }

  return base as T
}

function appendVirtual<
  T extends AnyObject,
  K extends string & keyof T,
  D extends Desc<T, T[K]> & {
    "override"?: boolean
    "settable"?: boolean
  } = Desc<T, T[K]> & {
    "override"?: boolean
    "settable"?: boolean
  }
>(base: Partial<T>, key: K, desc: D) {
  if (!(lock in base)) {
    $defineProperty(base, lock, {
      "writable": true,
      "value": undefined
    })
  }

  assign: {
    if (!desc.override && key in base)
      break assign

    const {get: getPre, set: setPre} = desc

    if (!getPre) {
      if (desc.settable) {
        $defineProperty(base, key, {
          ...desc,
          "configurable": true,
          set: setting<T>(key),
        })
        break assign
      }

      $defineProperty(base, key, desc)

      break assign
    }

    $defineProperty(base, key, {
      ...desc,
      get: wrap(getPre, key),
      set: !setPre ? setting<T>(key) : wrap(setPre, key),
    })
  }

  return base as T
}

function wrap(fn: Fn, k: string) {
  return function <T>(this: T, val?: any) {
    const self = this as T & {[lock]: undefined|null|Set<string>}
    let locker = self[lock]

    if (locker === null)
      return

    if (locker?.has(k)) {
      self[lock] = null
      return 
    }

    const isInit = locker !== undefined ? false
    : (
      locker = self[lock] = new Set(),
      true
    )

    locker.add(k)

    let result = undefined
    , isError = false

    try {
      result = fn.call(this, val)
    } catch (err) {
      isError = true
      result = err
    }

    if (self[lock] === null)
      return 

    // can add double checks
    if (!isInit)
      locker.delete(k)
    else {
      locker.clear()
      self[lock] = undefined
    }

    if (isError)
      throw result
    else
      return result
  }
}

function setting<T, K extends keyof T = keyof T>(k: K, afterSet?: typeof defaultDesc) {
  return function(this: T, value: T[K]) {
    if (!afterSet) {
      delete this[k]
      this[k] = value
      return
    }

    $defineProperty(this, k, {
      ...afterSet,
      value,
    })
  }
}