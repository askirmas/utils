import { arrayAt } from "./at"
describe(arrayAt.name, () => {
  it("array is falsy", () => expect(arrayAt(
    undefined, 1
  )).toBe(undefined))

  it("get pos", () => expect(arrayAt(
    [0, 1, 2], 0
  )).toBe(0))
  
  it("get neg", () => expect(arrayAt(
    [0, 1, 2], -1
  )).toBe(2))

  it("set pos", () => {
    const arr = [0, 1, 2]
    arrayAt(arr, 0, 4)
    expect(arr).toStrictEqual([4, 1, 2])
  })

  it("set neg", () => {
    const arr = [0, 1, 2]
    arrayAt(arr, -1, 4)
    expect(arr).toStrictEqual([0, 1, 4])
  })  

it("del pos", () => {
    const arr = [0, 1, 2]
    arrayAt(arr, 0, null)
    expect(arr).toStrictEqual([, 1, 2])
  })

  it("del neg", () => {
    const arr = [0, 1, 2]
    arrayAt(arr, -1, null)
    expect(arr).toStrictEqual([0, 1])
  })    
})
