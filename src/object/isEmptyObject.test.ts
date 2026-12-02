import { isEmptyObject } from "./isEmptyObject";

describe(isEmptyObject.name, () => {
  it("{}", () => expect(isEmptyObject(
    {}
  )).toBe(true))

  it("{a: 1}", () => expect(isEmptyObject(
    {a: 1}
  )).toBe(false))

  it("Date", () => expect({
    "destructed": {...new Date},
    "isEmpty": isEmptyObject(new Date),
  }).toStrictEqual({
    "destructed": {},
    "isEmpty": false,
  }))
})
