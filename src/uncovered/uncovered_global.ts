import { uncoveredGlobalError } from "./uncovered_error"
import { makeUncovered } from "./uncovered_make"

export {
  uncoveredGlobal,
  uncoveredGlobalError
}
const uncoveredGlobal = makeUncovered(uncoveredGlobalError)
