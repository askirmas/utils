import { Fn } from "../types/fn.types"
import { freeze, isFrozen } from "./freeze"

export {
  cacheApply,
  cacheCall, cacheClear, cacheControl, cacheWrap, showStats
}

const {isArray: $isArray} = Array

const cacheControl = {
  "USE_CACHE": true,
  // todo no object in args
}

const $return = Symbol("return")

const CACHE = new Map()
, CACHED_FNS = new Map()
, locks = new WeakSet()
, stats = {
  "count": 0,
  "hits": 0,
}

function cacheClear(fn?: Fn) {
  if (!fn)
    CACHE.clear()
  else
    CACHE.delete(fn)
}

/** @deprecated Use cacheWrap */
function cacheCall<F extends Fn>(fn: F, ...args: Parameters<F>): ReturnType<F> {
  return cacheApply(fn, args)
}

function cacheApply<F extends Fn>(fn: F, args: Parameters<F>): ReturnType<F> {
 return cacheWrap(fn).apply(undefined, args)
}

function cacheWrap<F extends Fn>(fn: F): F {
  if (!cacheControl.USE_CACHE)
    return fn

  let cached = CACHED_FNS.get(fn)
  if (!cached) {
    const {name} = fn
    , cacheName = `${name}:cached`

    cached = {
      [cacheName]: function() {
        return cacheApplier(fn, arguments as unknown as Parameters<F>)
      }
    }[cacheName]

    CACHED_FNS.set(fn, cached)
  }
  return cached as F
}

function cacheApplier<F extends Fn>(fn: F, args: Parameters<F>): ReturnType<F> {
  if (!cacheControl.USE_CACHE)
    return fn.apply(undefined, args)

  let pointer = CACHE.get(fn)
  if (!pointer) {
    CACHE.set(fn, pointer = new Map())
  }

  // TODO zero args - but a bit senless
  const {length} = args
  for (let a = 0; a <= length; a++) {
    const arg = a === length ? $return : args[a]
    if (arg && typeof arg === "object" && !isFrozen(arg))
      return fn.apply(undefined, args)
    
    // if arg is not primitive - very unlikely
    let cached = pointer.get(arg)

    if (a !== length) {
      if (!cached) {
        cached = new Map()
        pointer.set(arg, cached)        
      }
    } else if (
      !cached
      || locks.has(cached)
    ) {
      const res = fn.apply(undefined, args)

      if ($isArray(res) || !(Symbol.iterator in res)) {
        // if (locks.has(cached))
        //   debugger
        pointer.set(arg, freeze(cached = res))
        stats.count++
      } else {
        const iter = res
        if (!cached) {
          pointer.set(arg,
            // no freeze - will be changed
            cached = []
          )
          locks.add(cached)
        }

        //@ts-expect-error
        return yieldAndCache(iter, cached)
      }
    } else {
      stats.hits++
    }

    pointer = cached
  }

  return pointer as ReturnType<F>
}

function* yieldAndCache<T>(iter: Iterable<T>, cached: T[]) {
  let c = 0
  let isLocked = locks.has(cached)

  if (isLocked)
  // TODO low level
  for (const item of iter) {
    // TODO if unlocked - yield from cache
    cached[c] = freeze(item)
    c++
    yield item

    if (!(isLocked = locks.has(cached)))
      break
  }

  if (isLocked) {
    stats.count++
    locks.delete(cached)
    freeze(cached)
  }
  else {
    const {length} = cached
    for (; c < length; c++)
      yield cached[c]
  }

  return
}

function showStats() {
  return stats
}
