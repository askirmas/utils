import { expectTs } from "./jest";
import {
  trajectoryGet,
  trajectorySet,
  trajectorySetMany
} from "./trajectory";

describe(trajectorySet.name, () => {
  type Item = {
    "o"?: {"n"?: {"l"?: number, "l2"?: number}, "$"?: number}
    "a"?: Array<{"i"?: number}>
  }

  it("empty trajectory is error", () => expectTs(() => trajectorySet(
    {} satisfies Item,
    "",
    1
  )).toThrow())

  it("simple single", () => expectTs(trajectorySet(
    {} satisfies Item,
    "o/n", {"l": 1}
  )).toStrictEqual({
    "o": {"n": {"l": 1}}
  } satisfies Item))

  it("leading /", () => expectTs(trajectorySet(
    {} satisfies Item,
    "/o/n/l", 1
  )).toStrictEqual({
    "o": {"n": {"l": 1}}
  } satisfies Item))

  it("single with array", () => expectTs(trajectorySet(
    {} satisfies Item,
    "a/0/i", 1
  )).toStrictEqual({
    "a": [{"i": 1}]
  } satisfies Item))

  it("array flex", () => expectTs(trajectorySet(
    {} satisfies Item,
    "a/$", {"i": 1}
  )).toStrictEqual({
    "a": [{"i": 1}]
  } satisfies Item))

  it("array push", () => expectTs(trajectorySet(
    {
      "a": [{"i": 1}]
    } satisfies Item,
    "a/$", {"i": 2}
  )).toStrictEqual({
    "a": [{"i": 1}, {"i": 2}]
  } satisfies Item))

  it("null is delete", () => expectTs(trajectorySet(
    {"o": {"n": {"l": 1, "l2": 2}}} satisfies Item,
    "o/n/l", null
  )).toStrictEqual({
    "o": {"n": {"l2": 2}}
  } satisfies Item))

  it("a//b - error", () => expectTs(() => trajectorySet(
    {} satisfies Item,
    "a//b", 1
  )).toThrow())

  it("Last ($) on object is literal", () => expectTs(trajectorySet(
    {"o": {"n": {}}} satisfies Item,
    "o/$", 2 
  )).toStrictEqual({
    "o": {"n": {}, "$": 2}
  } satisfies Item))
})

describe(trajectorySetMany.name, () => {
  it("simple", () => expectTs(trajectorySetMany({}, {
    "a/b/c": 1,
    "a/b/d": 2,
  })).toStrictEqual({
    "a": {"b": {
      "c": 1,
      "d": 2,
    }}
  }))

  it("don't mess with push in the middle", () => expectTs(trajectorySetMany(
    {},
    {
      "r/$/a": 1,
      "r/$/b": 2,
    }
  )).toStrictEqual({
    "r": [
      {"a": 1},
      {"b": 2},
    ]
  }))
})

describe(trajectoryGet.name, () => {
  it("example first", () => expectTs(trajectoryGet(
    {"a": [{"b": 1}, {"c": 2}]},
    "a/0"
  )).toStrictEqual(
    {"b": 1}
  ))

  it("example with last ($)", () => expectTs(trajectoryGet(
    {"a": [{"b": 1}, {"c": 2}]},
    "a/$"
  )).toStrictEqual(
    {"c": 2}
  ))  

  it("example with last ($) in the middle", () => expectTs(trajectoryGet(
    {"a": [{"b": 1}, {"c": 2}]},
    "a/$/c"
  )).toBe(
    2
  ))  

  it("absent", () => expectTs(trajectoryGet(
    {"a": [{"b": 1}, {"c": 2}]},
    "b/c"
  )).toStrictEqual(
    undefined
  ))

  it("leading '/'", () => expectTs(trajectoryGet(
    {"a": {"b": 1}},
    "/a/b"
  )).toBe(1))

  it("a//b", () => expectTs(() => trajectoryGet(
    {"a": {"b": 1}},
    "a//b"
  )).toThrow())  
})
