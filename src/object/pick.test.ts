import { expectTs } from "../jest";
import { pick } from "./pick";

describe(pick.name, () => {
  const source: Partial<Record<"a"|"b"|"c", number>> = {"a": 1, "b": 1}

  it("no target", () => {
    const result = pick(
      source,
      ["a", "c"]
    )

    //@ts-expect-error
    expectTs(result).toStrictEqual({
      "a": 1,
      "c": undefined
    })
  })
  
  it("with target", () => expectTs(pick(
    source,
    ["a", "c"],
    {"a": 2, "b": 2, "c": 2} as typeof source
    //@ts-expect-error
  )).toStrictEqual({
    "a": 1,
    "b": 2,
    "c": undefined
  }))
})
