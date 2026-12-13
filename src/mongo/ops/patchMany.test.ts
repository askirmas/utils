import { recreateTestCollection, testDependencies } from "../../dependency.testing";
import { toArray } from "../../iterable/toArray";
import { expectTs } from "../../jest";
import { patchMany } from "./patchMany";

const {
  mongoDb,
} = testDependencies()

type Item = {
  "id": number
  "userId": string
  "val": number
}

let lastInc = -1
function inc() {
  lastInc++
  return lastInc
}

describe(patchMany.name, () => {
  const coll = recreateTestCollection(mongoDb.collection<Item>(patchMany.name))
  , user1 = "user1"

  describe("simplest", () => {
    it("1. create couple docs", async () => {
      const items = [
        {"val": 1},
        {"val": 2},
      ] satisfies Partial<Item>[]
      , resp = await toArray(patchMany(coll,
        {
          "idKey": "id",
          "genId": inc,
        },
        items,
        {"userId": user1},    
      ))

      expectTs(resp).toMatchObject(items)
    })

    it("2. change & del & new & empty", async () => {
      const items = [
        {"id": 0, "val": 1.2},
        {"id": 1},
        {},
        {"val": 3},
        {},
      ] satisfies Partial<Item>[]
      , resp = await toArray(patchMany(coll,
        {
          "idKey": "id",
          "genId": inc,
        },
        items,
        {"userId": user1},
        "t2"
      ))

      expect(resp).toMatchObject([
        {"val": 1.2},
        null,
        null,
        {"val": 3},
      ])
    })
  })
})
