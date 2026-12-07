import { expectInRange, ExpectShape } from "../jest"
import type { Arg0 } from "../types/fn.types"
import { randomWeighted } from "./random-weighted"

describe(randomWeighted.name, () => {
  it("empty", () => expect(randomWeighted(
    []
  )).toBe(undefined))

  it("demo", () => {
    const groups = [
      {"weight": 1, "count": 1},
      {"weight": 2, "count": 2},
      {"weight": 4, "count": 4},
    ] satisfies Arg0<typeof randomWeighted>
    , res = randomWeighted(groups)

    expect(res).toStrictEqual({
      "weight": expect.any(Number),
      "index": expect.any(Number),
      "w": expect.any(Number),
    } satisfies ExpectShape<NonNullable<typeof res>>)
  })

  it("check of occurances", () => {
    const groups = [
      {"weight": 1, "count": 1},
      {"weight": 2, "count": 1},
    ] satisfies Arg0<typeof randomWeighted>
    , counts: number[] = []

    for (let i = 0; i < 10_000; i++) {
      const res = randomWeighted(groups)
      if (!res)
        throw Error("wtf")

      const {w} = res
      counts[w] = (counts[w] || 0) + 1
    }

    expect(counts.length).toBe(2)
    expectInRange(counts[1] / counts[0], 1.9, 2.1)
  })
})

