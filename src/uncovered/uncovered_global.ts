import { uncoveredMap } from "./uncovered_core"
import { makeUncovered } from "./uncovered_make"

export {
  uncoveredGlobal
}
const uncoveredGlobal = makeUncovered("Uncovered Global")
uncoveredMap.set(uncoveredGlobal, "Uncovered Global")
