import { Db, MongoClient } from "mongodb"
import type { Dependency } from "../dependency.types"

export {
  mongoDependency
}

function mongoDependency(
  url: string,
  opts?: ConstructorParameters<typeof MongoClient>[1]
) {
  const client = new MongoClient(url, opts)
  , dep: Dependency<Db> = {
    "dep": client.db(),
    async start() {
      await client.connect()
    },
    async stop() {
      await client.close()
    }
  }

  return dep
}
