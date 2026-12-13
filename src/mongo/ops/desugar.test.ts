import { ObjectId } from "mongodb";
import { expectTs } from "../../jest";
import { appendVirtuals } from "../../object/virtuals-append";
import { desugarForFind } from "./desugar";

describe(desugarForFind.name, () => {
  it("demo", () => {
    const _id = new ObjectId()
    , payload = {
      "prop": "val",
      "arr1": [1],
      "arr2": [1, 2, 3],
      "undefined": undefined,
      "empty": {},
      _id,
      "$and": [{}],
      "$skip": 2,
    }

    appendVirtuals(
      payload as typeof payload & {
        "hidden": string
        "freezed": string
      },
      {
        "hidden": {"value": "hidden", "enumerable": false, "configurable": true},
        "freezed": {"value": "hidden", "enumerable": true, "configurable": false},
      }
    )

    expectTs(desugarForFind(payload)).toStrictEqual({
      "$match": {
        "prop": "val",
        "arr1": 1,
        "arr2": {"$in": [1, 2, 3]},
        _id,
        "$and": [{}],
      },
      "params": {
        "skip": 2,
      }
    })
  })
})
