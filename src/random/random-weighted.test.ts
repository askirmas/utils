import { idfn } from "../fn"
import { expectInRange, ExpectShape, expectTs } from "../jest"
import { forIn } from "../object/forIn"
import type { Arg0 } from "../types/fn.types"
import { randomWeighted } from "./random-weighted"

describe(randomWeighted.name, () => {
  it("empty", () => expectTs(randomWeighted(
    []
  )).toBe(undefined))

  it("demo", () => {
    const groups = [
      {"weight": 1, "count": 1},
      {"weight": 2, "count": 2},
      {"weight": 4, "count": 4},
    ] satisfies Arg0<typeof randomWeighted>
    , res = randomWeighted(groups)

    expectTs(res).toStrictEqual({
      "weight": expect.any(Number),
      "index": expect.any(Number),
      "w": expect.any(Number),
    } satisfies ExpectShape<NonNullable<typeof res>>)
  })

  describe("exceptions", () => {
    it("empty array", () => expectTs(randomWeighted(
      []
    )).toBe(
      undefined
    ))

    it("with unprocessable values", () => expectTs(randomWeighted([
      {"count": 0, "weight": 1},
      {"count": -1, "weight": 1},
      {"count": 1, "weight": 0},
      {"count": 1, "weight": -1},

      {"count": 1, "weight": 0.1},
    ])).toStrictEqual({
      "weight": 0.1,
      "index": 0,
      "w": expect.any(Number)
    } satisfies ExpectShape<ReturnType<typeof randomWeighted>>))
  })

  describe("check of occurances", () => {
    forIn({
      undefined,
      pow2,
    }, (weightFn, name) => it(name, () => {
      const groups = [
        {"weight": 1, "count": 1},
        {"weight": 2, "count": 1},
      ] satisfies Arg0<typeof randomWeighted>
      , counts: number[] = []

      for (let i = 0; i < 10_000; i++) {
        const res = randomWeighted(groups, weightFn)
        if (!res)
          throw Error("wtf")

        const {w} = res
        counts[w] = (counts[w] || 0) + 1
      }

      expectTs(counts.length).toBe(2)
      const wfn = weightFn || idfn
      , expectedRatio = wfn(groups[1].weight) / wfn(groups[0].weight)
      expectInRange(counts[1] / counts[0], 0.9*expectedRatio, 1.1*expectedRatio)
    }))

    function pow2(x: number) {return 2 ** x}
  })
})

