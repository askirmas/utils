import { expectTs } from "../jest";
import { forIn } from "../object/forIn";
import { getDef } from "./getDef";
import { setDel } from "./setDel";

describe("getters", () => {
  describe("primivites => undefined", () => {
    for (const primitive of [null, "string"]) describe(`${primitive}`, () => {
      //@ts-expect-error
      it(setDel.name, () => expectTs(setDel(primitive, 1)).toBe(undefined))
      //@ts-expect-error
      it(getDef.name, () => expectTs(getDef(primitive, 1)).toBe(undefined))
    })
  })

  describe("function - call", () => {
    it(setDel.name, () => expectTs({
      "1": setDel(sum, 1, undefined),
      "1,2": setDel(sum, 1, 2),
    }).toStrictEqual({
      "1": 1,
      "1,2": 3,
    }))

    it(getDef.name, () => expectTs({
      "1": getDef(sum, 1),
      "1,2": getDef(sum, 1, 2),
    }).toStrictEqual({
      "1": 1,
      "1,2": 1,
    }))    
  })

  forIn({
    "object": [() => ({}), "a", 1, 2],
    "array": [() => [], 0, "a", "b"],
    "map": [() => new Map(), "a", 1, 2],
    "set": [() => new Set(), "a", 1, ""],
  } as const, ([sourcing, key, val1, val2], title) => describe(title, () => {
    it(setDel.name, () => {
      const source: any = sourcing()
      expectTs([
        {"start": setDel(source, key, undefined)},
        {"set1": setDel(source, key, val1)},
        {"got1": setDel(source, key, undefined)},
        {"set2": setDel(source, key, val2)},
        {"got2": setDel(source, key, undefined)},
        {"del": setDel(source, key, null)},
        {"gotDel": setDel(source, key, undefined)},
      //@ts-expect-error
      ]).toStrictEqual((source instanceof Set && (val1 = !!val1, val2 = val2 ? true : undefined), [
        {"start": undefined},
        {"set1": val1},
        {"got1": val1},
        {"set2": val2},
        {"got2": val2},
        {"del": undefined},
        {"gotDel": undefined},
      ]))
    })

    it(getDef.name, () => {
      const source: any = sourcing()
      expectTs([
        {"start": getDef(source, key)},
        {"skippable": getDef(source, key, () => undefined)},
        {"gotSkippable": getDef(source, key)},           
        {"set1": getDef(source, key, () => val1)},
        {"got1": getDef(source, key)},
        {"set2": getDef(source, key, val2)},
        {"got2": getDef(source, key)},      
        {"del": getDef(source, key, null)},
        {"gotDel": getDef(source, key)},
        {"delFn": getDef(source, key, () => null)},
        {"gotDelFn": getDef(source, key)}, 
        //@ts-expect-error
      ]).toStrictEqual((source instanceof Set && (val1 = !!val1), [
        {"start": undefined},
        {"skippable": undefined},
        {"gotSkippable": undefined},
        {"set1": val1},
        {"got1": val1},
        {"set2": val1},
        {"got2": val1},
        {"del": val1},
        {"gotDel": val1},
        {"delFn": val1},
        {"gotDelFn": val1},     
      ]))
    })    
  }))

  function sum(..._: number[]) {
    let sum = 0
    for (let a = arguments.length; a-->0;)
      sum += arguments[a]

    return sum
  }
})
