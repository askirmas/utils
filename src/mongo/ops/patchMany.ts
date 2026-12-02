import { AnyBulkWriteOperation, ObjectId } from "mongodb";
import { deleteUndefined } from "../../object/deleteUndefined";
import { isEmptyObject } from "../../object/isEmptyObject";
import type { AnyObject } from "../../ts-utils.types";
import type { CollectionWriteable } from "../types";
import { bulkWrite } from "./bulkWrite";
import { FILTER_NOTHING } from "./const";

export {
  patchMany
};

const deleteNothingStage = {
  "deleteMany": {"filter": FILTER_NOTHING}
} as const satisfies AnyBulkWriteOperation<{"_id": ObjectId}>

/**
 * - create: `{...data}`
 * - modify: `{id, ...data}`
 * - del: `{id}`
 */
async function* patchMany<
  Item extends AnyObject,
  IdKey extends string & keyof Item,
>(
  coll: CollectionWriteable<Item>,
  { idKey, genId }: {
    "idKey": IdKey,
    "genId": () => Item[IdKey]
  },
  items: Partial<Item>[],
  common?: Partial<Item>,
  // projection? 
  opPrefix?: string // TODO pick from 'common.trace'
) {
  const SINGLE_OP = true

  // extend op
  const opVal = `${new ObjectId()}`
  , op = !opPrefix ? opVal : `${opPrefix}:${patchMany.name}:${opVal}`
  , deleteIds: Item[IdKey][] = []
  , deleteStage = {"deleteMany": {"filter": {
    ...common,
    [idKey]: {"$in": deleteIds}
  } as typeof common & {[k in typeof idKey]: {"$in": typeof deleteIds}}
  }}
  , bulkOps: AnyBulkWriteOperation<Item>[] = SINGLE_OP
  ? [deleteStage]
  : []

  const {length} = items

  for (let i = 0; i < length; i++) {
    const item = items[i]
    if (!item || isEmptyObject(item))
      continue

    const id = item[idKey]
    , data = (
      delete item[idKey],
      item
    )

    if (isEmptyObject(data)) {
      id && deleteIds.push(id)
      continue
    }

    const bulkOp: AnyBulkWriteOperation<Item> = {
      "updateOne": {
        //@ts-expect-error Due to `[idKey]`
        "filter": id === undefined ? {"_id": {"$exists": false}}
        : {
          ...common,
          [idKey]: id,
        },
        "update": {
          // currentDate or NOW
          //@ts-expect-error Due to `[idKey]`
          "$set": deleteUndefined({
            ...common,
            ...data,
            [idKey]: id !== undefined ? undefined
            : genId(),
            "_op": op,
            "_i": i,
          }),
        },
        "upsert": true,
      }
    }
    bulkOps.push(bulkOp)
  }

  if (deleteIds.length) {
    if (!SINGLE_OP)
      
      await coll.deleteMany(
        //@ts-expect-error Due to `[idKey]`
        {
          ...common,
          [idKey]: {"$in": deleteIds}
        },
        {
          "comment": op,
        })
  } else {
    if (SINGLE_OP)
      bulkOps[0] = deleteNothingStage
  }

  if (
    bulkOps.length
    - +SINGLE_OP
  )
    await bulkWrite(coll, bulkOps, {
      "comment": op,
    })

  const cursor = coll.find(
    //@ts-expect-error TODO Require
    {"_op": op},
    {
      "sort": {"_i": 1},
      "projection": {
        "_op": 0,
        "_id": 0, // TODO from argument
        // "_i": 1,
      }
    }
  )

  let i = 0

  try {
    for await (const item of cursor) {
      const {_i} = item
      delete item._i

      //istanbul ignore next
      if (i > _i!) {
        debugger
        throw Error()
      }

      for (i; i < _i!; i++)
        yield null

      i++

      yield item      
    }
  } finally {
    await cursor.close()
  }
  
}