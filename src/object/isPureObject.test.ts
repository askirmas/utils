import { expectTs } from "../jest";
import { isPureObject } from "./isPureObject";

describe(isPureObject.name, () => {
  it("non object", () => expectTs(isPureObject(
    1
  )).toBe(false))

  it("null", () => expectTs(isPureObject(
    null
  )).toBe(false))

  it("{}", () => expectTs(isPureObject(
    {}
  )).toBe(true))

  it("Object.create(null)", () => expectTs(isPureObject(
    Object.create(null)
  )).toBe(true))
  
  it("Date", () => expectTs(isPureObject(
    new Date()
  )).toBe(false))
})
