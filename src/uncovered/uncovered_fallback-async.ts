import { fallbackUncovered } from "./uncovered_fallback"
import { isUncovered } from "./uncovered_is"

export {
  fallbackUncoveredAsync
}

const fallbackUncoveredAsync: typeof fallbackUncovered = function fallbackUncoveredAsync() {
  const fns = arguments
  , {length} = fns

  const fnWithFallback = async function() {
    let lastUncovered = undefined
    for (let f = 0; f < length; f++) {
      const fn = fns[f]
      , res = await (
        typeof fn === "function" ? fn.apply(undefined, arguments)
        : fn
      )
      
      if (isUncovered(res)) {
        lastUncovered = res
        continue
      }

      return res
    }

    return lastUncovered
  } as any

  return fnWithFallback
}
