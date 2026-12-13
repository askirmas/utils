import { fill } from "../array/fill";
import { toArray } from "../iterable/toArray";
import { expectTs } from "../jest";
import { Arg0 } from "../types/fn.types";
import { cacheCall, cacheClear, cacheControl } from "./cache-core";
import { freeze } from "./freeze";

describe(cacheCall.name, () => {
  let defaultCaching: boolean
  beforeAll(() => {defaultCaching = cacheControl.USE_CACHE; cacheControl.USE_CACHE = true})
  afterAll(() => cacheControl.USE_CACHE = defaultCaching)

  it("not fixed args", () => {
    const fns = {
      args(...args: any[]) {
        return args
      },
      argsCached(...args: any) {
        return cacheCall(this.args, ...args)
      }
    }
    , r01 = fns.argsCached()
    , r02 = fns.argsCached()
    , r11 = fns.argsCached(1)
    , r12 = fns.argsCached(1)

    expectTs({
      "r0eq": r01 === r02,
      "r1eq": r11 === r12,
      "r0": r01,
      "r1": r11,
    }).toStrictEqual({
      "r0eq": true,
      "r1eq": true,
      "r0": [],
      "r1": [1],
    })
  })

  describe("cache toggle", () =>
    [false, true].forEach((USE_CACHE, i) => describe(`${USE_CACHE}#${i}`, () => {
      beforeAll(() => cacheControl.USE_CACHE = USE_CACHE)
      it("array", () => {
        let calls = 0
        const fns = {
          arr(n: number, start: number) {
            calls++
            return Array.from({"length": n}, (_, i) => i + start)
          },
          arrCached(n: number, start: number) {
            return cacheCall(this.arr, n, start)
          }
        }
        , res1 = fns.arrCached(2, 0)
        , res2 = fns.arrCached(2, 0)

        expectTs(res1).toStrictEqual(res2)
        expectTs(res1 === res2).toBe(USE_CACHE)
        expectTs(calls).toBe(USE_CACHE ? 1 : 2)
      })

      it("obj", () => {
        let calls = 0
        const fns = {
          obj(n: number) {
            calls++
            return {n}
          },
          objCached(n: number) {
            return cacheCall(this.obj, n)
          }
        }
        , res1 = fns.objCached(2)
        , res2 = fns.objCached(2)

        expectTs(res1).toStrictEqual(res2)
        expectTs(res1 === res2).toBe(USE_CACHE)
        expectTs(calls).toBe(USE_CACHE ? 1 : 2)
      })
    }))
  )

  describe("iter", () => {
    beforeAll(() => cacheControl.USE_CACHE = true)
    beforeEach(() => cacheClear())
    it("base", () => {
      let calls = 0
      const fns = {
        * iter(n: number) {
          calls++
          for (let i = 0; i < n; i++)
            yield i
        },
        iterCached(n: number) {
          return cacheCall(this.iter, n)
        }
      }
      
      toArray(fns.iterCached(2))
      const res2 = toArray(fns.iterCached(2))
      , res3 = toArray(fns.iterCached(2))

      expectTs(res2).toBe(res3)
      expectTs(calls).toBe(1)
    })

    it("concurrent doesn't mess things", () => {
      let calls = 0
      , yields = 0
      , yielded = 0
      , finished = 0
      const fns = {
        * iter(n: number) {
          calls++
          for (let i = 0; i < n; i++) {
            yields++
            yield i
            yielded++
          }
          finished++
        },
        iterCached(n: number) {
          return cacheCall(this.iter, n)
        }
      }
      
      const n = 4
      , concN = 4
      , concs = Array.from({"length": concN}, () => fns.iterCached(n))
      , first = concs[1].next()
      , [resFresh, resStarted] = concs.map(iter => toArray(iter))

      const cached1 = toArray(fns.iterCached(n))
      , cached2 = toArray(fns.iterCached(n))

      expectTs(cached1).toBe(cached2)
      expectTs({first, resFresh, resStarted}).toStrictEqual({
        "first": {"value": 0, "done": false},
        "resFresh": Array.from({"length": n}, (_, i) => i),
        "resStarted": Array.from({"length": n - 1}, (_, i) => i + 1),
      })
      expectTs({
        calls,
        yields,
        yielded,
        finished,
      }).toStrictEqual({
        "calls": 2,
        "yields": n + 1,
        "yielded": n,
        "finished": 1,
      })
    })
  })

  describe("arg is object", () => {
    it("x", () => {
      const fns = {
        obj(n: number) {
          return {n}
        },
        objCached(n: number) {
          return cacheCall(this.obj, n)
        },
        inc({n}: {n: number}) {
          return {"n": n + 1}
        },
        incCached(obj: Arg0<typeof this.inc>) {
          return cacheCall(this.inc, obj)
        }
      }

      const cachedObj = fns.objCached(1)
      , manualObj = {...cachedObj}
      , reusable = {...cachedObj}
      freeze(reusable)

      const cachedIncs = fill(2, () => fns.incCached(cachedObj))
      , manualIncs = fill(2, () => fns.incCached(manualObj))
      , reusableIncs = fill(2, () => fns.incCached(reusable))

      expectTs({
        "cached": cachedIncs[0] === cachedIncs[1],
        "manual": manualIncs[0] === manualIncs[1],
        "reusable": reusableIncs[0] === reusableIncs[1],
      }).toStrictEqual({
        "cached": true,
        "manual": false,
        "reusable": true,
      })
    })
  })
})