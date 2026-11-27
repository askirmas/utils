import { trajectorySet, trajectorySetMany } from "./trajectory";

describe(trajectorySet.name, () => {
  it("simple single", () => expect(trajectorySet(
    {},
    "a/b/c", 1
  )).toStrictEqual({
    "a": {"b": {"c": 1}}
  }))

  it("simple single - starts with /", () => expect(trajectorySet(
    {},
    "/a/b/c", 1
  )).toStrictEqual({
    "a": {"b": {"c": 1}}
  }))

  it("single with array", () => expect(trajectorySet(
    {},
    "a/0/c", 1
  )).toStrictEqual({
    "a": [{"c": 1}]
  }))

  it("array flex", () => expect(trajectorySet(
    {},
    "a/$", 1
  )).toStrictEqual({
    "a": [1]
  }))

  it("array push", () => expect(trajectorySet(
    {
      "a": [1]
    },
    "a/$", 2
  )).toStrictEqual({
    "a": [1, 2]
  }))

  it("null is delete", () => expect(trajectorySet(
    {
      "a": {"b": 1}
    },
    "a/b", null
  )).toStrictEqual({
    "a": {}
  }))
})

describe(trajectorySetMany.name, () => {
  it("simple", () => expect(trajectorySetMany({}, {
    "a/b/c": 1,
    "a/b/d": 2,
  })).toStrictEqual({
    "a": {"b": {
      "c": 1,
      "d": 2,
    }}
  }))

  it("don't mess with push in the middle", () => expect(trajectorySetMany(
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
