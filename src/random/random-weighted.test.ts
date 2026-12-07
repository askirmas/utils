import type { Arg0 } from "../types/fn.types"
import { randomWeighted } from "./random-weighted"

describe(randomWeighted.name, () => {
  it("demo", () => {
    const groups = [
      {"weight": 1, "count": 1},
      {"weight": 2, "count": 2},
      {"weight": 4, "count": 4},
    ] satisfies Arg0<typeof randomWeighted>
    , res = randomWeighted(groups)

    expect(res).toBeDefined()
  })
})

