import { Fn } from "../types/fn.types";
import { immediate } from "./immediate";

export {
  newWaitGroup
};

/** @see https://gobyexample.com/waitgroups */
function newWaitGroup() {
  let counter = 0
  , res: undefined|Fn
  , prom: undefined|Promise<void>

  function add(count = 1) {
    counter += count
  }

  function done(count = 1) {
    counter -= count

    if (counter > 0)
      return

    if (counter < 0)
      throw Error("Negative counter")
    
    res && res()
    return
  }

  /** No workers - no fire */
  function wait() {
    return prom ||= waitProm()
  }

  async function waitProm() {
    await immediate()
    new Promise(r => {
      res = r
    })
  }

  return {
    add,
    done,
    wait,
  }
}
