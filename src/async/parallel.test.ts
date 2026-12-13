import { toArray } from "../iterable/toArray"
import { expectTs } from "../jest"
import { makeAbort } from "./abort"
import { iterToNop } from "./asyncToNop"
import { parallel } from "./parallel"
import { sleep } from "./sleep"

describe(parallel.name, () => {
  async function* gen0() {
    yield 0.1
    yield 0.2
    yield 0.3
  }

  async function* gen1() {
    yield 1
    await sleep(250)
    yield 1
    await sleep(500)
    yield 3
    await sleep(500)
    yield 5
  }

  async function* gen2() {
    await sleep(500)
    yield 2
    await sleep(500)
    yield 4
    yield 6
    await sleep(500)
    yield 6
  }

  async function* genErr() {
    await sleep(500)
    yield -1
    await sleep(500)
    throw new Error()
  }

  function gens() {
    return [gen1(), gen2(), gen0()] as const
  }

  function resp() {
    return [
      1, 0.1, 0.2, 0.3,
      1, 2, 3, 4, 6, 5, 6
    ] as const
  }

  it("instant", async () => expect(
    await toArray(parallel(gens()))
  ).toStrictEqual(resp()))

  it("delayed", async () => {
    const collected = []

    for await (const item of parallel(gens())) {
      collected.push(item)
      await sleep(100)
    }

    expect(collected).toStrictEqual(resp())
  })

  it("abortize", async () => {
    const collected = []
    , {controller, signal} = makeAbort()

    setTimeout(() => controller.abort(), 625)
    
    for await (const item of signal(parallel([gen1(), gen2()]))) 
      collected.push(item)

    expectTs(collected).toStrictEqual([
      1, 1, 2
    ])
  })

  it("internal throw", async () => {
    const collected = []

    try {
      for await (const item of parallel([gen1(), genErr()])) {
        collected.push(item)
      }
    } catch (_) {}

    expectTs(collected).toStrictEqual([
      1, 1, -1, 3
    ])
  })

  it("parallel on empty array", async () => {
    const worked = await Promise.race([
      iterToNop(parallel([])).then(() => true),
      sleep(500).then(() => false)
    ])

    expectTs(worked).toBe(true)
  })

  it("with workers", async () => {
    const cursor = parallel(gens())
    , collected = await toArray(cursor)
    
    expect(collected).toStrictEqual(resp())
  })
})
