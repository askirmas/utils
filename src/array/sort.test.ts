import { expectTs } from "../jest";
import {
  sort
} from "./sort";

beforeEach(() => gc!())

describe(sort.name, () => {
  it("demo", () => expectTs(sort(
    [
      {"key": "a", "value": 1, "id": 3},
      {"key": "b", "value": 2, "id": 4},
      {"key": "b", "value": 2, "id": 2},
      {"key": "a", "value": 3, "id": 1},
    ],
    {
      "key": 1,
      "value": -1
    }
  )).toStrictEqual([
    {"key": "a", "value": 3, "id": 1},
    {"key": "a", "value": 1, "id": 3},
    {"key": "b", "value": 2, "id": 4},
    {"key": "b", "value": 2, "id": 2},
  ]))
})
