import { expectTs } from "../jest";
import type { Arg1 } from "../types/fn.types";
import { appendVirtuals } from "./virtuals-append";

describe(appendVirtuals.name, () => {
  type Item = {
    "a": number
    "b": number
  }

  describe("ex1", () => {
    const desc = {
      "a": {
        get() {return this.b - 1},
        set(v) {this.b = v + 1}
      },    
      "b": {
        get() {return this.a + 1},
        set(v) {this.a = v - 1}
      }
    } satisfies Arg1<typeof appendVirtuals<Item>>

    it("basic", () => {
      const obj = appendVirtuals({"a": 1} as Item, desc)

      expectTs([
        obj.b,
        (
          obj.b += 1,
          obj.b
        ),
        obj.a
      ]).toStrictEqual([2, 3, 2])
    })

    it("loop of get", () => {
      const obj = appendVirtuals({} as Item, desc)
      expectTs(obj.a).toBe(undefined!)
    })

    it("loop of set", () => {
      const obj = appendVirtuals({} as Item, desc)
      obj.a = 1
      expectTs(obj.a).toBe(undefined!)
    })

    it("copyable", () => {
      const source = appendVirtuals({"a": 1} as Item, desc)
      , target = {...source}
      expectTs(target).toStrictEqual({
        "a": 1,
        "b": 2,
      })
    })
  })

  describe("settable", () => {
    const desc = {
      "a": undefined,
      "b": {
        get() {return this.a + 1},
        "settable": true,
      }
      //@ts-expect-error //TODO Fix Types of property 'a' are incompatible. Type 'undefined'
    } satisfies Arg1<typeof appendVirtuals<Item>>

    it("demo", () => {
      //@ts-expect-error //TODO Fix Types of property 'a' are incompatible. Type 'undefined'
      const obj = appendVirtuals({"a": 1} as Item, desc)
      expectTs([
        obj.b,
        (
          obj.b = 4,
          obj.b
        )
      ]).toStrictEqual([
        2,
        4
      ])
    })
  })
})
