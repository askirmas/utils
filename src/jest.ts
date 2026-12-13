import { expect } from "@jest/globals"
import type {
  Dict,
  OptionalKeys,
  Replace,
  RequiredKeys,
} from "./ts-utils.types"

export {
  expectInRange,
  expectTs
}
export type {
  ExpectShape
}

type ExpectShape<T extends undefined|null|Dict>
= {[K in RequiredKeys<NonNullable<T>>]: any}
& {[K in OptionalKeys<NonNullable<T>>]?: any}

/* istanbul ignore next */
function expectInRange(n: number, min: number, max: number) {
  switch (true) {
    case n < min:
      expect(n).toBeGreaterThan(min)
    case n > max:
      expect(n).toBeLessThan(max)
  }
}

function expectTs<T>(probe: T) {
  const statement = expect(probe)
  return statement as Replace<typeof statement, {
    "toStrictEqual": (exp: T) => ReturnType<typeof statement.toStrictEqual>
    "toEqual": (exp: T) => ReturnType<typeof statement.toStrictEqual>
    "toBe": (exp: T) => ReturnType<typeof statement.toStrictEqual>
  }>
}
