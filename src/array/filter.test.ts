import { expectTs } from "../jest";
import { isTruthy } from "../primitive";
import { filter } from "./filter";

describe(filter.name, () => {
  it("no changes", () => expectTs(filter(
    [1, 2, 3],
    () => true
  )).toStrictEqual(
    [1, 2, 3]
  ))

  it("false in the middle", () => expectTs(filter(
    [1, undefined, 3],
    isTruthy,
  )).toStrictEqual(
    [1, 3]
  ))
})
