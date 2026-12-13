import { expectTs } from "../jest";
import { immediate } from "./immediate";
import { nextTick } from "./nextTick";

it("node event loop", async () => {
  const acc: string[] = []

  await Promise.all([
    immediate().then(() => acc.push(immediate.name)),
    nextTick().then(() => acc.push(nextTick.name)),
  ])

  expectTs(acc).toStrictEqual([
    nextTick.name,
    immediate.name
  ])
})