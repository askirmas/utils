import { expectTs } from "../jest"
import { fallbackUncovered } from "./uncovered_fallback"
import { ifUncovered } from "./uncovered_if"
import { makeUncovered } from "./uncovered_make"

describe(fallbackUncovered.name, () => {
  it("example", () => {
    const sizeOf = fallbackUncovered(arrayLength, setSize)
    expectTs({
      "array": sizeOf([1]),
      "set": sizeOf(new Set([1])),
      "string": ifUncovered(sizeOf(
        //@ts-expect-error
        "abc"
      ), -1),
    }).toStrictEqual({
      "array": 1,
      "set": 1,
      "string": -1,
    })
  })

  it("example with value at last", () => {
    const sizeOf = fallbackUncovered(arrayLength, setSize, -1)

    expectTs({
      "array": sizeOf([1]),
      "set": sizeOf(new Set([1])),
      "string": sizeOf(
        //@ts-expect-error
        "abc"
      ),
      "no arg": sizeOf()
    }).toStrictEqual({
      "array": 1,
      "set": 1,
      "string": -1,
      "no arg": -1,
    })
  })

  it("until first value", () => {
    const sizeOf = fallbackUncovered(arrayLength, -1, setSize, -2)

    expectTs({
      "array": sizeOf([1]),
      "set": sizeOf(new Set([1])),
    }).toStrictEqual({
      "array": 1,
      "set": -1,
    })
  })

  function arrayLength<T extends any[]>(probe: T) { return Array.isArray(probe) ? probe.length : makeUncovered("Not an array")}
  function setSize<T extends Set<any>>(probe: T) { return probe instanceof Set ? probe.size : makeUncovered("Not a set")}
})
