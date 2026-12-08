import { filter } from "../../array/filter";
import { closeCursor } from "../../async/cursor-close";
import { isPureObject } from "../../object/isPureObject";
import { isTruthy } from "../../primitive";
import type { AnyObject, Dict, OmitStrict, Query, Require, SelectParams } from "../../ts-utils.types";
import type { Arg1 } from "../../types/fn.types";
import type { falsy } from "../../types/primitive.types";
import type { CollectionReadOnly } from "../types";
import { desugarForFind } from "./desugar";

export {
  seekOneNext
};

async function seekOneNext<Entity extends AnyObject>(
  collection: CollectionReadOnly<Entity>,
  query: Query<Entity>
  & Require<Partial<OmitStrict<SelectParams<Entity>, "$hint">>,
    "$skip"|"$sort"
  >,
  // TODO null is first
  item: falsy|Partial<Entity>,
  opts?: Arg1<typeof collection.aggregate>
) {
  const {$match, params} = desugarForFind<Entity>(query)
  , {
    "sort": $sort,
    "skip": $skip = 1,
    "projection": $project,
  } = params

  if (
    !$sort || !isPureObject($sort)
    || !($skip && $skip > 0)
  )
    throw Error("400")

  if (!item)
    return await collection.findOne($match, {
      ...opts,
      ...params,
      "skip": undefined as any,
    })

  const $and: AnyObject[] = []
  , lookupLets: Dict<string> = {}

  for (const key in $sort) {
    //@ts-expect-error TODO $sort is only dict
    const dir: number = $sort[key as keyof typeof $sort]
    , keyExp = `$${key}`
    , keyVar = `$$${key}`

    lookupLets[key] = `$${key}`

    $and.push(
      dir > 0
      ? {"$gte": [keyExp, keyVar]}
      : {"$lte": [keyExp, keyVar]}
    )
  }

  const stages = [
    {"$match": item},
    {"$limit": 1},
    {"$lookup": {
      "from": collection.collectionName,
      "as": "v",
      "let": lookupLets,
      "pipeline": filter([
        {"$match": {"$and": [
          $match,
          {"$expr": {$and}},
        ]}},
        {$sort},
        {$skip},
        {"$limit": 1},
        $project && {$project}
      ], isTruthy),
    }},
    {"$project": {
      "_id": 0,
      "v": {"$first": "$v"}
    }}
  ]
  , cursor = collection.aggregate<{"v": Entity}>(stages, opts)
  
  try {
    for await (const item of cursor)
      return item.v ?? null

    return null
  } finally {
    await closeCursor(cursor)
  }
} 
