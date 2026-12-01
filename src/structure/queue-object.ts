import type {
  AnyObject
} from "../ts-utils.types"

export {
  makeObjectQueue
}

const nextKey = Symbol("next")
, WARN_SIZE = 10_000

type WithN<T extends AnyObject> = T & {
  [nextKey]?: WithN<T>
}

/** Specifically for mutable objects */
function makeObjectQueue<T extends AnyObject, E = null>(
  // istanbul ignore next
  onEmpty: E = null as E
) {
  let head = undefined as undefined|WithN<T>
  , tail = head
  , size = 0

  return {
    get length() {
      return size
    },
    get size() {
      return size
    },
    get head() {
      return head
    },
    shift,
    push,
    clear,
    next: shift,
    return: clear,
  }

  function shift() {
    if (!size)
      return onEmpty
    // istanbul ignore next: Impossible
    if (!head)
      throw Error("No head with size")

    const $return = head

    head = head[nextKey]
    size--

    delete $return[nextKey]
    return $return as T
  }

  function push(next: T) {
    tail = head === undefined
    ? head = next //as IteratorYieldResult<T>
    : tail![nextKey] = next // as IteratorYieldResult<T>

    size++

    // istanbul ignore next
    if (size > WARN_SIZE)
      console.warn("warn: Too big queue", Error().stack)

    return size
  }

  function clear() {
    head = undefined
    tail = undefined
    size = 0

    return onEmpty
  }
}
