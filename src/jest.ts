import { expect } from "@jest/globals"
import type {
  Dict,
  OptionalKeys,
  RequiredKeys
} from "./ts-utils.types"

export {
  expectInRange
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