import { expectTs } from "../jest";
import { shallowCopy, shallowCopyItems } from "./copy-shallow";

describe(shallowCopy.name, () => {
  it("dict", () => {
    const source = {"a": 1} as {readonly "a": number}
    , result = shallowCopy(source)

    result.a = 2

    expectTs({
      source,
      result,
    }).toStrictEqual({
      "source": {"a": 1},
      "result": {"a": 2},
    })
  })

  it("dict + target", () => {
    const source = {"a": 1} as {readonly "a": number}
    , target = {"b": 0} as {"a": number, "b": number}
    , result = shallowCopy(source, target)

    result.a = 2

    expectTs({
      source,
      target,
      result,
    }).toStrictEqual({
      "source": {"a": 1},
      "target": {"b": 0, "a": 2},
      "result": {"b": 0, "a": 2},
    })
  })

  it("array", () => {
    const source = [1, 2] as readonly number[]
    , result = shallowCopy(source)

    result[0] = 2

    expectTs({
      source,
      result,
    }).toStrictEqual({
      "source": [1, 2],
      "result": [2, 2],
    })
  })

  it("array + target", () => {
    const source = [1, 2] as readonly number[]
    , target = [0] as (string|number)[]
    , result = shallowCopy(source,
      //@ts-expect-error notation is wrong
      target
    )

    result[0] = 2

    expectTs({
      source,
      target,
      result,
    }).toStrictEqual({
      "source": [1, 2],
      "target": [2, 1, 2],
      "result": [2, 1, 2],
    })
  })

  it("TBD Map", () => expectTs(() => shallowCopy(
    new Map([["a", 1]])
  )).toThrow())

  describe("exceptions", () => {
    it("null", () => expectTs(shallowCopy(
      //@ts-expect-error
      null
      //@ts-expect-error
    )).toBe(null))
  })
})

describe(shallowCopyItems.name, () => {
  type Item = Partial<{
    "a": number
    "b": number
  }>

  it("target", () => {
    const source = [{"a": 1}]
    , result = shallowCopyItems(source,)

    result[0].a = 2

    expectTs({
      source,
      result
    }).toStrictEqual({
      "source": [{"a": 1}],
      "result": [{"a": 2}],
    })
  })

  it("example + target", () => {
    const source: Item[] = [{"a": 1}]
    , target: Item[] = [{"b": 0}]
    , result = shallowCopyItems(
      source,
      target
    )

    result[0].b = 1
    result[1].a = 2

    expectTs({
      source,
      target,
      result
    }).toStrictEqual({
      "source": [{"a": 1}],
      "target": [{"b": 1}, {"a": 2}],
      "result": [{"b": 1}, {"a": 2}],
    })
  })

  describe("exception", () => {
    it("null", () => expectTs(shallowCopyItems(
      null
    )).toBe(null))

    it("not array - fallback to copy", () => expectTs(shallowCopyItems<Item>(
      {"a": 1},
      {"b": 2}
    )).toStrictEqual({
      "a": 1,
      "b": 2,
    }))
  })
})
