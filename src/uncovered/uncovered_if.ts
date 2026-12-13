import { isUncovered } from "./uncovered_is"

export {
  ifUncovered
}

function ifUncovered<T, R = T>(probe: T, fallback: R | (() => R)): T|R {
  const is = isUncovered(probe)
  if (!is)
    return probe

  if (typeof fallback === "function")
    //@ts-expect-error
    return fallback()
  else 
    return fallback
}
