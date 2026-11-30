export {
  FILTER_NOTHING,
}

const FILTER_NOTHING = {
  "_id": {"$exists": false}
} as const
