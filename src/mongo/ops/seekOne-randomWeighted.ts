import type { Filter, FindOptions } from "mongodb";
import { randomWeighted } from "../../random/random-weighted";
import type { AnyObject, Dict } from "../../ts-utils.types";
import type { Arg0 } from "../../types/fn.types";
import type { CollectionReadOnly } from "../types";

export {
  seekOneRandom
};

type Agged = {
  "_id": number
"v": number
}

async function seekOneRandom<Entity extends AnyObject>(
  collection: CollectionReadOnly<Entity>,
  match: Filter<Entity>, // TODO Query
  /** weight opts */
  {
    weightExpr,
    weightMapping,
  }: {
    "weightExpr": `$${string}`|Dict,
    weightMapping?: (w: number) => number,
  },
  mongoOpts?: FindOptions/*<Entity>*/  
) {
  const pipeline = [
    {"$match": {"$and": [
      match,
      {
        "$expr": {"$gt": [weightExpr, 0]}
      }
    ]}},
    {"$group": {
      "_id": weightExpr,
      "v": {"$count": {}},
    }}
  ]
  , weights = await collection.aggregate<Agged>(pipeline, mongoOpts)
  .map(reshape)
  .toArray()

  const randomed = randomWeighted(weights, weightMapping)
  if (!randomed)
    return

  const {
    weight,
    index,
  } = randomed
  , item = await collection.findOne(
    //@ts-expect-error No idea why
    {"$and": [
      match,
      {"$expr": {"$eq": [weight, weightExpr]}}
    ]},
    {
      ...mongoOpts,
     "skip": index,
     "limit": 1, 
    }
  )

  return item!
}

function reshape(item: Agged) {
  const weightItem = item as unknown as Arg0<typeof randomWeighted>[number]
  weightItem.weight = item._id
  weightItem.count = item.v
  //@ts-expect-error
  delete item._id
  //@ts-expect-error
  delete item.v

  return weightItem
}
