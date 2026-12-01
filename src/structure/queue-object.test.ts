import { makeObjectQueue } from "./queue-object";

describe(makeObjectQueue.name, () => {
  type Item = {
    "val": number
  }

  const queue = makeObjectQueue<Item>()
  , items: Item[] = [
    {"val": 1},
    {"val": 2},
  ]

  it("0.0 check", () => expect(
    queue
  ).toMatchObject({
    "length": 0,
    "size": 0,
    "head": undefined,
  }))

  it(`0.1 ${queue.shift.name} on empty`, () => expect(
    queue.shift()
  ).toBe(
    null
  ))

  it(`1.0 ${queue.push.name} one and only`, () => {
    const pushedResp = items.map(item => queue.push(item))

    expect({
      pushedResp,
      queue,
    }).toStrictEqual({
      "pushedResp": items.map((_, i) => 1 + i),
      "queue": expect.objectContaining({
        "length": items.length,
        "size": items.length,
        "head": items[0],
      })
    })
  })

  it(`1.1 ${queue.shift.name} one and only`, () => {
    const shifted = items.map(() => queue.shift())

    expect({
      shifted,
      queue,
    }).toStrictEqual({
      "shifted": items,
      "queue": expect.objectContaining({
        "length": 0,
        "size": 0,
        "head": undefined,
      })
    })
  })

  it(`2. ${queue.clear.name}`, () => {
    queue.push(items[0])
    queue.clear()
    expect({
      queue,
      "shifted": queue.shift(),
    }).toStrictEqual({
      "queue": expect.objectContaining({
        "length": 0,
        "size": 0,
        "head": undefined,
      }),
      "shifted": null,
    })
  })
})
