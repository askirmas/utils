import { expectTs } from "../jest";
import { patchDeep2 } from "./patch-deep2";

describe(patchDeep2.name, () => {
  describe("primitives@flat", () => {
    const sourcing = () => ({
      "change": "before",
      "donothing": true,
      "del": "del",
    })
    , patch = {
      "change": "changed",
      "donothing": undefined,
      "del": null
    }
    , expectation = {
      "change": "changed",
      "donothing": true,
    }

    it("immutable", () => {
      const source = sourcing()
      , target = {}
      , resp = patchDeep2(source, patch, target)
      expectTs(resp).toStrictEqual(expectation)
      expectTs(target).toBe(resp)
      expectTs(source).toStrictEqual(sourcing())
    })

    it("mutable", () => {
      const source = sourcing()
      , resp = patchDeep2(source, patch)
      expectTs(resp).toStrictEqual(expectation)
      //@ts-expect-error
      expectTs(source).toBe(resp)
    })
  })

  describe("arrays", () => {
    const sourcing = () => ({
      "toPush": "1",
      "push": ["1", "2"],
      "merge": ["1", "2"],
    })
    , patch = {
      "toPush": ["2", "3"],
      "push": "3",
      "merge": ["3", "4"],
    }
    , expectation = {
      "toPush": ["1", "2", "3"],
      "push": ["1", "2", "3"],
      "merge": ["1", "2", "3", "4"],
    }

    it("immutable", () => {
      const source = sourcing()
      , target = {}
      //@ts-expect-error
      , resp = patchDeep2(source, patch, target)
      //@ts-expect-error
      expectTs(resp).toStrictEqual(expectation)
      expectTs(target).toBe(resp)
      expectTs(source).toStrictEqual(sourcing())
    })

    it("mutable", () => {
      const source = sourcing()
      //@ts-expect-error
      , resp = patchDeep2(source, patch)
      //@ts-expect-error
      expectTs(resp).toStrictEqual(expectation)
      //@ts-expect-error
      expectTs(source).toBe(resp)
    })
  })

  describe("objects are merge", () => {
    const sourcing = () => ({
      "a": 1,
      "nest": {
        "change": "before",
        "donothing": true,
        "del": "del",
      },
      "push": [{"a": 1}, {"b": 2}]
    })
    , patch = {
      "b": 2,
      "nest": {
        "change": "changed",
        "donothing": undefined,
        "del": null
      },
      "push": {"c": 3}
    }
    , expectation = {
      "a": 1,
      "b": 2,
      "nest": {
        "change": "changed",
        "donothing": true,
      },
      "push": [{"a": 1}, {"b": 2}, {"c": 3}]
    }

    it("immutable", () => {
      const source = sourcing()
      , target = {}
      //@ts-expect-error
      , resp = patchDeep2(source, patch, target)
      //@ts-expect-error later
      expectTs(resp).toStrictEqual(expectation)
      expectTs(target).toBe(resp)
      expectTs(source).toStrictEqual(sourcing())
    })

    it("mutable", () => {
      const source = sourcing()
      //@ts-expect-error
      , resp = patchDeep2(source, patch)
      //@ts-expect-error later
      expectTs(resp).toStrictEqual(expectation)
      //@ts-expect-error later
      expectTs(source).toBe(resp)
    })
  })


})