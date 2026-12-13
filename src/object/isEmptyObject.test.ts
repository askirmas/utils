import { expectTs } from "../jest";
import { isEmptyObject } from "./isEmptyObject";

describe(isEmptyObject.name, () => {
  it("{}", () => expectTs(isEmptyObject(
    {}
  )).toBe(true))

  it("{a: 1}", () => expectTs(isEmptyObject(
    {a: 1}
  )).toBe(false))

  it("Date", () => expectTs({
    "destructed": {...new Date},
    "isEmpty": isEmptyObject(new Date),
  }).toStrictEqual({
    //@ts-expect-error
    "destructed": {},
    "isEmpty": false,
  }))
})
