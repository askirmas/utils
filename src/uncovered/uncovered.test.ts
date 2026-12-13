import { sleep } from "../async/sleep"
import { invoke } from "../fn"
import { expectTs } from "../jest"
import { fallUncovered, isUncovered, makeUncovered, uncoveredCause } from "./uncovered"

describe(makeUncovered.name, () => {
  describe("no error", () => {
    it("compare primitive", () => expect(
      makeUncovered() === true
    ).toBe(false))

    it("compare with other instance", () => expect(
      makeUncovered() === makeUncovered()
    ).toBe(false))

    it("in if", () => expect(
      makeUncovered() ? true : false
    ).toBe(true))

    it("booleanize", () => expect(
      !!makeUncovered()
    ).toBe(true))
  })

  it("to Json", () => expect(() =>
    JSON.stringify(makeUncovered())
  ).toThrow())

  it("to string", () => expect(() =>
    `${makeUncovered()}`
  ).toThrow())

  it("with await", async () => {
    expect(isUncovered(await xxx())).toBe(true)

    async function xxx() {
      await sleep(10)
      return makeUncovered()
    }
  })

  it("set value", () => expect(() =>
    //@ts-expect-error
    makeUncovered()[0] = "a"
  ).toThrow())

  it("info @ error", () => {
    const err = invoke(() => {
      try {
        return fnHigh()
      } catch (err) {
        return err
      }
    })

    expect(err).toMatchObject({
      "stack": expect.stringContaining(` ${first.name} `),
      "cause": {"stack": expect.stringContaining(` ${fnLow.name} `)}
    })

    function fnHigh() {
      const val = fnLow()
      , res = first(val)

      return res
    }

    function fnLow() {
      return makeUncovered("idk")
    }
    function first(probe: any) {
      return probe[0]
    }
  })
})

describe(uncoveredCause.name, () => {
  it("example", () => {
    const uncovered = fn()
    , cause = uncoveredCause(uncovered)

    expect(cause).toMatchObject({
      "stack": expect.stringContaining(` ${fn.name} `)
    })

    function fn() {return makeUncovered("idk")}
  })

  it("string, not uncovered", () => expect(uncoveredCause(
    "abc"
  )).toBe(
    undefined
  ))
})

describe(fallUncovered.name, () => {
  it("example", () => {
    //@ts-expe ct-error No idea yet
    const sizeOf = fallUncovered(arrayLength, setSize)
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
    const sizeOf = fallUncovered(arrayLength, setSize, -1)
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
