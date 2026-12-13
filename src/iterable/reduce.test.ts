import { sleep } from "../async/sleep";
import { expectTs } from "../jest";
import { reduce } from "./reduce";

describe(reduce.name, () => {
  describe("exceptions - just callback", () => {
    it("function", () => {
      expectTs(reduce(
        fn,
        (_, item) => item(),
        ""
      )).toBe(fn())

      function fn() {return "whatever"}
    })

    it("null", () => expectTs(reduce(
      null,
      (acc, item) => `${acc},${item}`,
      "first"
    )).toBe("first,null"))

    it("undefined", () => expectTs(reduce(
      undefined,
      (acc, item) => `${acc},${item}`,
      "first"
    )).toBe("first,undefined"))    

    it("string", () => expectTs(reduce(
      "string",
      (acc, item) => `${acc},${item}`,
      "first"
    )).toBe("first,string"))    
  })

  it("array", () => {
    const arring = () => [1, 2, 3]
    expectTs(reduce(
      arring(),
      (acc, item, i) => (
        acc[i] = item,
        acc
      ),
      [0]
    )).toStrictEqual(arring())
  })

  it("array-like", () => {
    const arring = () => [1, 2, 3]
    expectTs(reduce(
      {...arring(), "length": arring().length},
      (acc, item, i) => (
        acc[i] = item,
        acc
      ),
      [0]
    )).toStrictEqual(arring())
  })

  it("object is yet exception", () => {
    const arring = () => [1, 2, 3]
    expectTs(reduce(
      {...arring()} as Record<number, number>,
      (_, item) => item,
      0 as any
    )).toStrictEqual({...arring()})
  })

  it("iterable", () => {
    const arring = () => [1, 2, 3]
    expectTs(reduce(
      arring()[Symbol.iterator](),
      (acc, item, i) => (acc[i] = item, acc),
      [0]
    )).toStrictEqual(arring())
  })

  it("async iterable", async () => {
    const arring = () => [1, 2, 3]
    expectTs(await reduce(
      gen(arring()),
      (acc, item, i) => (acc[i] = item, acc),
      [0]
    )).toStrictEqual(arring())
  })
})

async function* gen<T>(arr: T[]) {
  for (let a = 0; a < arr.length; a++) {
    await sleep(10)
    yield arr[a]
  }    
}
