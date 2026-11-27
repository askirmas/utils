import {
  deanon,
  idfn,
  invoke,
  nop,
  nopPromise,
  pipe,
  renameFn,
  trueFn
} from "./fn";

describe(renameFn.name, () => {
  it("anon", () => expect(renameFn(
    "renamed",
    () => {}
  ).name).toBe("renamed"))

  it("named", () => expect(renameFn(
    "renamed",
    function named() {}
  ).name).toBe("renamed"))
})

describe(deanon.name, () => {
  it("anon", () => expect(deanon(
    "renamed",
    () => {}
  ).name).toBe("renamed"))

  it("named", () => expect(deanon(
    "renamed",
    function named() {}
  ).name).toBe("named"))
})

it(nop.name, () => expect(nop(1, 2, 3)).toBe(undefined))
it(nopPromise.name, async () => {
  const prom = nopPromise(1, 2, 3)
  expect({
    "isProm": prom instanceof Promise,
    "return": await prom
  }).toStrictEqual({
    "isProm": true,
    "return": undefined,
  })
})

it(idfn.name, () => {
  const x = {}
  expect(idfn(x)).toBe(x)
})

it(trueFn.name, () => expect(trueFn()).toBe(true))

it(invoke.name, () => expect(invoke(
  () => 1
)).toBe(1))

it(pipe.name, () => expect(pipe(
  1,
  x => ({"x": x + 1}),
  obj => `${obj.x}`,
  str => +str
)).toBe(2))