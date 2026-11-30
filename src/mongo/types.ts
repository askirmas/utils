import type {
  Collection,
  Db,
  MongoClient
} from "mongodb"
import type {
  AnyObject,
  Dict
} from "../ts-utils.types"

export type {
  CollectionReadOnly,
  CollectionWriteable,
}

type CollectionReadOnly<T extends AnyObject = Dict> = CollectionReadOnly_<T> & {
  "shards"?: CollectionReadOnly_<T>[]
}

type CollectionReadOnly_<T extends AnyObject = Dict> = Pick<CollectionWriteable<T>,
  |"find"|"findOne"|"aggregate"|"distinct"
  |"estimatedDocumentCount"|"hint"|"watch"
  |"indexExists"|"indexes"|"indexInformation"|"listIndexes"
  |"isCapped"|"options"|"readConcern"|"readPreference"
  |"collectionName"|"dbName"|"namespace"|"s"
  |"_$ts"
>

type CollectionWriteable<T extends AnyObject = Dict> = Omit<Collection<T>,
  |"count"|"countDocuments"
  // mongo versions compatibility
  |"listSearchIndexes"|"createSearchIndex"|"createSearchIndexes"|"dropSearchIndex"|"updateSearchIndex"
> & {
  "_$ts"?: T,
  "s"?: {
    "db": Db & {
      "client"?: MongoClient & {
        "s"?: {
          "url": string,
          "options": MongoClient["options"]
        }
      }
    }
  }
}
