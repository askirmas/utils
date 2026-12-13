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
import { expectTs } from "./jest";

describe(renameFn.name, () => {
  it("anon", () => expectTs(renameFn(
    "renamed",
    () => {}
  ).name).toBe("renamed"))

  it("named", () => expectTs(renameFn(
    "renamed",
    function named() {}
  ).name).toBe("renamed"))
})

describe(deanon.name, () => {
  it("anon", () => expectTs(deanon(
    "renamed",
    () => {}
  ).name).toBe("renamed"))

  it("named", () => expectTs(deanon(
    "renamed",
    function named() {}
  ).name).toBe("named"))
})

it(nop.name, () => expectTs(nop(1, 2, 3)).toBe(undefined))
it(nopPromise.name, async () => {
  const prom = nopPromise(1, 2, 3)
  expectTs({
    "isProm": prom instanceof Promise,
    "return": await prom
  }).toStrictEqual({
    "isProm": true,
    "return": undefined,
  })
})

it(idfn.name, () => {
  const x = {}
  expectTs(idfn(x)).toBe(x)
})

it(trueFn.name, () => expectTs(trueFn()).toBe(true))

it(invoke.name, () => expectTs(invoke(
  () => 1
)).toBe(1))

it(pipe.name, () => expectTs(pipe(
  1,
  x => ({"x": x + 1}),
  obj => `${obj.x}`,
  str => +str
)).toBe(2))