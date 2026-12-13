import { uncoveredMap } from "./uncovered_core"
import { isUncovered } from "./uncovered_is"

export {
  uncoveredCause
}

function uncoveredCause<T>(arg: T) {
  const cause = uncoveredMap.get(arg)

  if (cause !== undefined)
    return cause

  return isUncovered(arg) || undefined
}
