import { uncoveredCause } from "./uncovered_cause"
import { makeUncovered } from "./uncovered_make"

describe(uncoveredCause.name, () => {
  it("example", () => {
    const uncovered = fn()
    , cause = uncoveredCause(uncovered)

    expect(cause).toMatchObject({
      "stack": expect.stringContaining(` ${fn.name} `)
    })

    function fn() {return makeUncovered("idk")}
  })

  it("string, not uncovered", () => expect(uncoveredCause(
    "abc"
  )).toBe(
    undefined
  ))
})
