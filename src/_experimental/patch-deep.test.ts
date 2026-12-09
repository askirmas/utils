import { patchDeep } from "./patch-deep"

describe(patchDeep.name, () => {
  it("primitive", () => expect(patchDeep("a", "b")).toBe("b"))

  describe("singleton", () => {
    const source = {"a": "a"}

    it("same", () => expect(patchDeep(source, source)).toBe(source))
    it("clone", () => expect(patchDeep(source, {...source})).toBe(source))
    it("empty", () => expect(patchDeep(source, {})).toBe(source))
    it("no patch", () => expect(patchDeep(source, undefined)).toBe(source))
    it("patch", () => expect(patchDeep({} as typeof source, source)).toBe(source))
  })

  describe("array", () => {
    const arr = ["a"]
    , p1 = ["b"]
    , more = ["a", "b"]

    it("clone", () => expect(patchDeep(arr, ["a"])).toBe(arr))
    it("overwrite", () => expect(patchDeep(arr, p1)).toBe(p1))
    it("patch", () => expect(patchDeep(arr, more)).toBe(more))
  })

  it("assoc", () => {
    const s = {
      "same": "same",
      "untouched": "untouched",
      "undefined": "undefined",
      "delete": "delete",
      "modify": "1" as string|number,
      "overwrite": {"0": 0}
    } as const
    , source = s as Partial<typeof s & {"add": "add"}>
    , patch = {
      "same": "same",
      "undefined": undefined,
      "delete": null,
      "already deleted": null,
      "modify": 1,
      "overwrite": [0],
      "add": "add",
    } as const
    , merged = {
      "same": "same",
      "untouched": "untouched",
      "undefined": "undefined",
      "modify": 1,
      "overwrite": [0],
      "add": "add"
    }

    expect(patchDeep(source, patch)).toStrictEqual(merged)
    expect(patchDeep({"deep": source}, {"deep": patch})).toStrictEqual({"deep": merged})
  })  
})
