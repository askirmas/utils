import { expectTs } from "../jest";
import { forEach } from "./forEach";

describe(forEach.name, () => {
  it("array", () => {
    const input = [0, 1, 2]
    , output: number[] = []
    forEach(input, (v, i) => output[i] = v + 1)
    expectTs(output).toStrictEqual([1, 2, 3])
  })

  it("iter", () => {
    const input = (function*() {
      for (let i = 0; i <= 2; i++)
        yield i
    })()
    , output: number[] = []
    forEach(input, (v, i) => output[i] = v + 1)
    expectTs(output).toStrictEqual([1, 2, 3])
  })

  it("array", () => {
    const input = {"a": 0, "b": 1, "c": 2}
    , output: string[] = []
    forEach(input, (v, k) => output[v] = k)
    expectTs(output).toStrictEqual(["a", "b", "c"])
  })

  describe("exceptions", () => {
    it("undefined", () => {
      let called = false
      // ts-expect-error if exceptions not in notation
      forEach(undefined, () => called = true)
      expectTs(called).toBe(true)
    })

    it("some class", () => {
      let called = false
      // ts-expect-error if exceptions not in notation
      forEach(new Date(), () => called = true)
      expectTs(called).toBe(false)
    })
  })
})
