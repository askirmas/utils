import { uncoveredMap } from "./uncovered_core"

export {
  isUncovered
}

function isUncovered<T>(probe: T): boolean {
  const is = uncoveredMap.has(probe)
  return is
}
