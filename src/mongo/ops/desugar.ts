import type { Filter, FindOptions } from "mongodb"
import { isEmptyObject } from "../../object/isEmptyObject"
import { isPureObject } from "../../object/isPureObject"
import type {
  AnyObject,
  EmptyObject,
  Query,
  SelectParams
} from "../../ts-utils.types"
import type { Ever } from "../../types/never.types"

export {
  desugarForFind,
}

const {
  isArray: $isArray,
} = Array
, {
  getOwnPropertyDescriptor: $getOwnPropertyDescriptor
} = Object

const selectParams2findOpts = {
  "$hint": "hint",
  "$limit": "limit",
  "$skip": "skip",
  "$project": "projection",
  "$sort": "sort",
  "$comment": "comment",
} as const satisfies {[k in "$comment"|keyof SelectParams<AnyObject>]: keyof FindOptions}

function desugarForFind<Entity extends AnyObject>(
  payload: Readonly<Query<Entity> & Partial<SelectParams<Entity>>>
) {
  // TODO Consider payload as string and ObjectId means ObjectId
  const params: FindOptions/*<Entity>*/ = {
    // Consider explicit "projection": {"_id": 0}
  }
  , $match: Filter<Entity> = {}
  
  for (const k in payload) {
    const key = k as string & keyof typeof payload
    , val = payload[key]

    if (val === undefined)
      continue

    if (key in selectParams2findOpts) {
      // TODO {_id: 0} if not explicit

      //@ts-expect-error
      params[selectParams2findOpts[key]] = val

      continue
    }

    if (key[0] === "$") {
      $match[key] = val
      continue
    }

    const desc = $getOwnPropertyDescriptor(payload, key)
    if (desc?.configurable === false)
      continue

    const next = desugarCondition(val)
    if (next !== undefined)
      $match[key] = next
  }

  return { $match, params };
}


function desugarCondition<T>(
  condition: T,
) {
  // TODO Consider `null` as `{$exists: false}`
  if ($isArray(condition)) {
    const arr = condition
    , {length} = arr

    if (length === 1) {
      const first = arr[0]

      return first as Extract<T, any[]>[number]
    }

    return {"$in": arr as Extract<T, any[]>}
  }

  if (
    isPureObject(condition)
    && isEmptyObject(condition)
  )
    return undefined as Ever<Extract<T, EmptyObject>, undefined>

  return condition as Exclude<T, null|any[]|EmptyObject>
}
