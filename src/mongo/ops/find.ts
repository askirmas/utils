import type { FindCursor, FindOptions } from "mongodb"
import type { AnyObject, Query, SelectParams } from "../../ts-utils.types"
import type { CollectionReadOnly } from "../types"
import { desugarForFind } from "./desugar"

export {
    find
}

const {
  assign: $assign,
} = Object

function find<Entity extends AnyObject, Resp = Entity>(
  collection: CollectionReadOnly<Entity>,
  payload: Query<Entity> & Partial<SelectParams<Entity>>,
  opts?: FindOptions/*<Entity>*/
) {
  const {$match, params} = desugarForFind<Entity>(payload)

  return collection.find<
    //@ts-expect-error
    Resp
  >(
    $match,
    !opts ? params
    : $assign(params, opts)
  ) as FindCursor<AnyObject extends Resp ? Entity : Resp>
}
