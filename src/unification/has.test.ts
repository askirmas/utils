import { expectTs } from "../jest";
import { forIn } from "../object/forIn";
import { has } from "./has";

describe(has.name, () => {
  describe("exceptions => undefined", () => void forIn({
    "null": null,
    "primitive": "primitive",
    "fn": () => {},
  }, (val, title) => it(title, () => expectTs(has(
    //@ts-expect-error
    val, 1
  )).toBe(undefined))))

  forIn({
    "object": [
      {"a": 1, "b": undefined},
      {"a": true, "b": true, "c": false}
    ],
    "map": [
      new Map([["a", 1], ["b", undefined]]),
      {"a": true, "b": true, "c": false, "size": false}
    ],
    "array": [
      [1], {"0": true, 1: false, "length": true}
    ],
    "set": [
      new Set(["a"]),
      {"a": true, "b": false, "size": false}
    ],
  }, ([source, asserts], title) => it(title, () => expectTs(
    //@ts-expect-error
    forIn(asserts, (_, k) => has(source, k))
  ).toStrictEqual(asserts)))
})
