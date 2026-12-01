import { durate } from "../durate";
import { sleep } from "./sleep";

describe(sleep.name, () => {
  it("demo", async () => {
    const time = 100

    const end = durate()
    await sleep(time)
    const duration = end()
    
    expect(duration).toBeGreaterThan(time - 1)
    expect(duration).toBeLessThan(time + 10)
  })
})
