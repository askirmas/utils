import { sleep } from "../async/sleep";
import { reduce } from "./reduce";

describe(reduce.name, () => {
  describe("exceptions - just callback", () => {
    it("function", () => {
      expect(reduce(
        fn,
        (_, item) => item(),
        ""
      )).toBe(fn())

      function fn() {return "whatever"}
    })

    it("null", () => expect(reduce(
      null,
      (acc, item) => `${acc},${item}`,
      "first"
    )).toBe("first,null"))

    it("undefined", () => expect(reduce(
      undefined,
      (acc, item) => `${acc},${item}`,
      "first"
    )).toBe("first,undefined"))    

    it("string", () => expect(reduce(
      "string",
      (acc, item) => `${acc},${item}`,
      "first"
    )).toBe("first,string"))    
  })

  it("array-like", () => {
    const arring = () => [1, 2, 3]
    expect(reduce(
      {...arring(), "length": arring().length},
      (acc, item, i) => (
        //@ts-expect-error Coz reduce<unknown> somehow
        acc[i] = item,
        acc
      ),
      [0]
    )).toStrictEqual(arring())
  })

  it("object is yet exception", () => {
    const arring = () => [1, 2, 3]
    expect(reduce(
      {...arring()},
      (_, item) => item,
      0
    )).toStrictEqual({...arring()})
  })

  it("iterable", () => {
    const arring = () => [1, 2, 3]
    expect(reduce(
      arring()[Symbol.iterator](),
      (acc, item, i) => (acc[i] = item, acc),
      [0]
    )).toStrictEqual(arring())
  })

  it("async iterable", async () => {
    const arring = () => [1, 2, 3]
    expect(await reduce(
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
