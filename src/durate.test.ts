import { performance } from "perf_hooks"
import { durate } from "./durate"
import { expectTs } from "./jest"

describe(durate.name, () => {
  it(Date.name, () => {
    const end = durate(Date.now)
    , duration = end()

    expectTs(duration).toBe(0)
  })

  it("performance", () => {
    const end = durate(() => performance.now())
    , duration = end()

    expectTs(duration).toBeLessThan(1)
  })
})