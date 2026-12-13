import { durate } from "../durate";
import { expectTs } from "../jest";
import { sleep } from "./sleep";

describe(sleep.name, () => {
  it("demo", async () => {
    const time = 100

    const end = durate()
    await sleep(time)
    const duration = end()
    
    expectTs(duration).toBeGreaterThan(time - 1)
    expectTs(duration).toBeLessThan(time + 10)
  })
})
