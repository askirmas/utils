import { Fn } from "../types/fn.types"
import { uncoveredCause } from "./uncovered_cause"

export {
  forUncovered
}

function forUncovered<T, R = T>(
  probe: T,
  fallback: R & Exclude<R, Fn> | ((arg: Exclude<ReturnType<typeof uncoveredCause>, undefined>) => R)
): T|R {
  const cause = uncoveredCause(probe)
  if (cause === undefined)
    return probe

  if (typeof fallback === "function")
    //@ts-expect-error
    return fallback(cause)
  else 
    return fallback
}
