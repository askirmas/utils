import { expectTs } from "../jest"
import { arrayAt } from "./at"
describe(arrayAt.name, () => {
  it("array is falsy", () => expectTs(arrayAt(
    undefined, 1
  )).toBe(undefined))

  it("get pos", () => expectTs(arrayAt(
    [0, 1, 2], 0
  )).toBe(0))
  
  it("get neg", () => expectTs(arrayAt(
    [0, 1, 2], -1
  )).toBe(2))

  it("set pos", () => {
    const arr = [0, 1, 2]
    arrayAt(arr, 0, 4)
    expectTs(arr).toStrictEqual([4, 1, 2])
  })

  it("set neg", () => {
    const arr = [0, 1, 2]
    arrayAt(arr, -1, 4)
    expectTs(arr).toStrictEqual([0, 1, 4])
  })  

it("del pos", () => {
    const arr: Array<undefined|number> = [0, 1, 2]
    arrayAt(arr, 0, null)
    expectTs(arr).toStrictEqual([, 1, 2])
  })

  it("del neg", () => {
    const arr = [0, 1, 2]
    arrayAt(arr, -1, null)
    expectTs(arr).toStrictEqual([0, 1])
  })    
})
