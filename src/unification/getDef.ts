import { get } from "./get"
import { set } from "./set"
import type { Keys, Values } from "./uni.types"

export {
  getDef
}

function getDef<
  T,
  K extends Keys<T> = Keys<T>,
>(
  source: T,
  key: K,
  def?: Values<T, K> | (<k extends K>(arg: k) => Values<T, k>)
): Values<T, K> {
  const res = get(source, key)
  if (res !== undefined)
    return res

  const next = typeof def === "function"
  //@ts-expect-error ...
  ? def(key)
  : def

  if (next === undefined)
    //@ts-expect-error ...
    return

  set(
    source,
    key,
    next
  )
  
  return next
}
