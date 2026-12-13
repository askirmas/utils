import { fill } from "../array/fill";
import { idfn, invoke } from "../fn";
import { toArray } from "../iterable/toArray";
import { expectTs } from "../jest";
import { iterToNop } from "./asyncToNop";
import { Channel, makeChannel } from "./channel";
import { sleep } from "./sleep";

describe(makeChannel.name, () => {
  describe("Basic", () => {
    for (const highWaterMark of [
      undefined,
      1
    ])
    it(`highWaterMark=${highWaterMark}`, async () => {
      const sleepTime = 50
      , genCount = 2
      , iterator = fill(3*genCount, idfn)[Symbol.iterator]()
      , channel = makeChannel<IteratorResult<number>>(highWaterMark)
      , receivers: number[][] = [
        [],
        []
      ]
  
      await Promise.all([
        multiWrite(iterator, channel, sleepTime, genCount),
        Promise.all(fill(2, i => reader(channel, receivers[i], sleepTime)))
      ])
  
      expectTs(receivers).toStrictEqual([
        [0, 2, 4],
        [1, 3, 5],
      ])
    })
  })

  it("push after close", async () => {
    const channel = makeChannel(1)

    channel.push({"value": "ok"})
    const pushing = invoke(async () => {
      try {
        return await channel.push({"value": "stuck"})
      } catch(err) {
        return err
      }
    })

    channel.close()

    const after = invoke(() => {
      try {
        return channel.push({"value": "after"})
      } catch (err) {
        return err
      }
    })

    expectTs(await pushing?.catch(idfn)).toMatchObject({
      "message": expect.any(String)
    })

    expectTs(after).toMatchObject({
      "message": expect.any(String)
    })
  })

  it("read after close", async () => {
    const channel = makeChannel<IteratorResult<string>>()
    , reading = toArray(channel)
    
    channel.push({"value": "ok"})
    setTimeout(() => channel.close(), 100)
    
    expectTs(await reading).toStrictEqual(["ok"])
  })
})

function multiWrite<T>(iterator: Iterable<T>, channel: Channel<IteratorResult<T>>, maxSleep: number, genCount: number) {
  return Promise.all(fill(genCount, () =>
    iterToNop(writer(iterator, channel, maxSleep))
  ))
  .then(() => channel.close())
}

async function* writer<T>(iterator: Iterable<T>, channel: Channel<IteratorResult<T>>, maxSleep: number) {
  await sleep(Math.random() * maxSleep)
  for (const value of iterator) {
    await channel.push({value})
    await sleep(Math.random() * maxSleep)
  }
}

async function reader<T>(channel: Channel<IteratorResult<T>>, buffer: T[], sleepTime: number) {
  for await (const value of channel) {
    buffer.push(value)

    await sleep(sleepTime)
  }
}
