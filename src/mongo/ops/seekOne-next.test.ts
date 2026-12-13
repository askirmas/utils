import {
  recreateTestCollection,
  testDependencies
} from "../../dependency.testing";
import { expectTs } from "../../jest";
import type { Arg1 } from "../../types/fn.types";
import { seekOneNext } from "./seekOne-next";

const {
  mongoDb,
} = testDependencies()


type Item = {
  "id": number
  "user": number
}

describe(seekOneNext.name, () => {
  const coll = recreateTestCollection(mongoDb.collection<Item>(seekOneNext.name))
  , items = [
    {"id": 0, "user": 1},
    {"id": 1, "user": 1},

    {"id": 10, "user": 0},
  ] satisfies Item[]

  beforeAll(async () => {
    await coll.insertMany(items)
  })

  it.todo("exceptions")

  it("demo", async () => {
    const user: Item["user"] = 1
    , seekParams = {
      user,
      "$skip": 1,
      "$sort": {"id": 1},
      "$project": {"id": 1, "_id": 0},
    } as const satisfies Arg1<typeof seekOneNext<Item>>
    , first = await seekOneNext(coll, seekParams, null)
    , second = await seekOneNext(coll, seekParams, first!)
    , third = await seekOneNext(coll, seekParams, second!)
    
    expectTs([first, second, third]).toStrictEqual([
      //@ts-expect-error TODO $project
      {"id": 0},
      //@ts-expect-error TODO $project
      {"id": 1},
      null
    ])
  })
})
