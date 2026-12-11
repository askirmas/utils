import { forEach } from "../unification/forEach"

export {
  freeze,
  isFrozen
}

const FROZEN = new WeakSet()
, {freeze: $freeze} = Object
, useFreeze = true

function freeze<T>(source: T) {
  if (source && typeof source === "object") {
    FROZEN.add(source)
    useFreeze && $freeze(source)
    forEach(source, freeze)
  }

  return source
}

function isFrozen(source: any) {
  return source && typeof source === "object" && FROZEN.has(source)
}
