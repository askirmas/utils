import { isPureObject } from "./isPureObject";

describe(isPureObject.name, () => {
  it("non object", () => expect(isPureObject(
    1
  )).toBe(false))

  it("null", () => expect(isPureObject(
    null
  )).toBe(false))

  it("{}", () => expect(isPureObject(
    {}
  )).toBe(true))

  it("Object.create(null)", () => expect(isPureObject(
    Object.create(null)
  )).toBe(true))
  
  it("Date", () => expect(isPureObject(
    new Date()
  )).toBe(false))
})
