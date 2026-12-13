import { expectTs } from "../jest"
import { isUncovered, makeUncovered } from "./uncovered"
import { fallbackUncovered } from "./uncovered_fallback"

describe(fallbackUncovered.name, () => {
  it("example", () => {
    //@ts-expe ct-error No idea yet
    const sizeOf = fallbackUncovered(arrayLength, setSize)
    , res = {
      "array": sizeOf([1]),
      "set": sizeOf(new Set([1])),
      "string": isUncovered(sizeOf(
        //@ts-expect-error
        "abc"
      )),
    }

    expectTs(res).toStrictEqual({
      "array": 1,
      "set": 1,
      "string": true,
    })
  })

  it("example with value", () => {
    const sizeOf = fallbackUncovered(arrayLength, setSize, -1)
    , res = {
      "array": sizeOf([1]),
      "set": sizeOf(new Set([1])),
      "string": sizeOf(
        //@ts-expect-error
        "abc"
      ),
      "no arg": sizeOf()
    }

    expectTs(res).toStrictEqual({
      "array": 1,
      "set": 1,
      "string": -1,
      "no arg": -1,
    })
  })

  function arrayLength<T extends any[]>(probe: T) { return Array.isArray(probe) ? probe.length : makeUncovered("Not an array")}
  function setSize<T extends Set<any>>(probe: T) { return probe instanceof Set ? probe.size : makeUncovered("Not a set")}
})
