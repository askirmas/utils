import {
  recreateTestCollection,
  testDependencies
} from "../../dependency.testing";
import { expectTs } from "../../jest";
import { seekOneRandom } from "./seekOne-randomWeighted";

const {
  mongoDb,
} = testDependencies()


type Item = {
  "w": number
  "i": number
  "user": number
}

describe(seekOneRandom.name, () => {
  const coll = recreateTestCollection(mongoDb.collection<Item>(seekOneRandom.name))
  , items = [
    {"i": 0, "w": 1, "user": 1},
    {"i": 1, "w": 1, "user": 1},
    {"i": 2, "w": 2, "user": 1},
    {"i": 3, "w": 2, "user": 1},

    {"i": 10, "w": 10, "user": 0},
  ] satisfies Item[]

  beforeAll(async () => {
    await coll.insertMany(items)
  })

  it("no items", async () => {
    const found = await seekOneRandom(
      coll,
      {"user": -1},
      {"weightExpr": "$w"},
    )

    expectTs(found).toBeFalsy()
  })

  it("check occurance", async () => {
    const occurances: number[] = []
    , iterations = 200
    , user: Item["user"] = 1
    for (let i = 0; i < iterations; i++) {
      const found = await seekOneRandom(
        coll,
        {user},
        {"weightExpr": "$w"},
        {"projection": {"i": 1, "_id": 0}}
      )
      , {i} = found!
      occurances[i] = 1 + (occurances[i] || 0)
    }

    const weights = items.filter(item => user === item.user).map(item => item.w)
    occurances.forEach((v, i, arr) => arr[i] = Math.round(
      v / iterations
      * weights.reduce((acc, w) => acc + w, 0)
    ))

    expectTs(occurances).toStrictEqual(weights)
  })
})
