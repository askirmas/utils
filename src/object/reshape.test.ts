import { expectTs } from "../jest";
import { reshape } from "./reshape";

describe(reshape.name, () => {
  it("demo", () => {
    const obj = {
      "keep": "Keep",
      "remove": "Remove",
      "rename": "Rename",
      "omit": "Omit",
      "replace": "Replace",
      "copy": "Copy",
    } as const
    , expectation = {
      "keep": "Keep",
      "renamed": "Rename",
      "replaced1": "Replace",
      "replaced2": "Replace",
      "copy": "Copy",
      "copy1": "Copy",
      "copy2": "Copy",
      "copy3": "Copy",
    } as const
    , result: typeof expectation = reshape(obj, {
      "keep": 1,
      "remove": 0,
      "renamed": "rename",
      "replace": false,
      "replaced1": "replace",
      "replaced2": "replace",
      "copy1": "copy",
      "copy": "copy",
      "copy2": "copy",
      "copy3": "copy",
    })

    expect(obj).toBe(result)
    expectTs(result).toStrictEqual(expectation)
  })

  it("TDD swap values", () => {
    const result = reshape({
      "swap1": 1,
      "swap2": 2
    }, {
      "swap2": "swap1",
      "swap1": "swap2"
    })

    expectTs(result).not.toStrictEqual({
      "swap1": 2,
      "swap2": 1
    })
    expect(result).toStrictEqual({
      "swap1": 1
    })
  })
})
