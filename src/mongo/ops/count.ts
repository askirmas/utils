import type { FindOptions } from "mongodb"
import { closeCursor } from "../../async/cursor-close"
import type { AnyObject, Query, SelectParams } from "../../ts-utils.types"
import type { CollectionReadOnly } from "../types"
import { find } from "./find"

export { count }

async function count<Entity extends AnyObject>(
  collection: CollectionReadOnly<Entity>,
  payload: Query<Entity> & Partial<SelectParams<Entity>>,
  opts?: FindOptions/*<Entity>*/
) {
  const cursor = find(collection, payload, opts)
  try {
    const cnt = cursor.count()
    return cnt
  } finally {
    await closeCursor(cursor)
  }
}
