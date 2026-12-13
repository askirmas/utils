import { expectTs } from "../jest";
import { forIn } from "../object/forIn";
import { includes } from "./includes";

describe(includes.name, () => {
  describe("exceptions => undefined", () => void forIn({
    "null": null,
    "fn": () => {},
  }, (val, title) => it(title, () => expectTs(includes(
    val, 1
  )).toBe(undefined))))

  forIn({
    "array": [
      ["1"],
      {"1": true, "2": false, "length": false}
    ],
    "arraylike": [
      makeArguments("1"),
      {"1": true, "2": false, "length": false}
    ],
    "set": [
      new Set(["1"]),
      {"1": true, "2": false, "size": false}
    ],
    "object": [
      {"a": "1"},
      {"1": true, "2": false}
    ],
    "map": [
      new Map([["a", "1"]]),
      {"1": true, "2": false, "size": false}
    ],
    "primitive": [
      "primitive",
      {"primitive": true, "p": false, "length": false}
    ]
  }, ([source, asserts], title) => it(title, () => expectTs(
    //@ts-expect-error
    forIn(asserts, (_, k) => includes(source, k))
  ).toStrictEqual(asserts)))

  function makeArguments(..._: any[]) {
    return arguments
  }
})
