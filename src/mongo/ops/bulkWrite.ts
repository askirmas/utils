import type { AnyBulkWriteOperation, BulkWriteOptions } from "mongodb"
import type { AnyObject } from "../../ts-utils.types"
import type { CollectionWriteable } from "../types"
import { prettifyMongoError } from "./error"

export {
  bulkWrite,
  bulkWriteOpts,
}

const bulkWriteOpts: BulkWriteOptions = {
  "forceServerObjectId": true,
  "ordered": false
}

async function bulkWrite<T extends AnyObject>(
  collection: CollectionWriteable<T>,
  operations: readonly AnyBulkWriteOperation<T>[],
  options?: BulkWriteOptions
) {
  try {
      return await collection.bulkWrite(operations as AnyBulkWriteOperation<T>[], {
      ...bulkWriteOpts,
      ...options
    })
  } catch (error: any) {
    throw prettifyMongoError(error, collection.collectionName, new Error())
  }
}
