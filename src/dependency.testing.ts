import { afterAll, beforeAll } from "@jest/globals";
import { mongoUrl } from "./config.testing";
import type { Dependency } from "./dependency.types";
import { mongoDependency } from "./mongo/dependency";
import type { CollectionWriteable } from "./mongo/types";
import { forIn } from "./object/forIn";
import type { Dict } from "./ts-utils.types";

export {
  testDependencies,
  recreateTestCollection,
};

function testDependencies() {
  return initTestDepencies({
    "mongoDb": mongoDependency(mongoUrl)
  })
}

function initTestDepencies<Deps extends Dict<Dependency<any>>>(
  deps: Deps
) {
  return forIn(deps, initTestDepency) as {
    [k in string & keyof Deps]: Deps[k]["dep"]
  }
}

function initTestDepency<T>(dep: Dependency<T>) {
  beforeAll(dep.start)
  afterAll(dep.stop)
  return dep.dep
}

function recreateTestCollection<T extends Dict>(
  coll: CollectionWriteable<T>,
  // TODO indexes
) {
  beforeAll(async () => {
    const {
      collectionName,
      db,
    } = coll
    , candidates = await db.listCollections({"name": collectionName}).toArray()
    if (candidates.find(c => c.name === collectionName))
      await db.dropCollection(collectionName)
    await db.createCollection(collectionName)
  })

  return coll
}