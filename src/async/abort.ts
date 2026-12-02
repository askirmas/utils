import { closeCursor } from "./cursor-close"
import type { Cursor } from "./cursor.type"

export {
  makeAbort
}

/** @example
 * const {signal = idfn} = payload
 * , items1 = await signal(collection1.find()).toArray()
 * 
 * for await (const item of signal(collection2.find()))
 *   for (let i = items1.length; i-->0;) {
 *     signal.throwIfAborted()
 * 
 *     //do stuff
 *   }
 * 
*/
type Signalize = Partial<AbortSignal> & {
  <C extends Cursor<any>>(cursor: C): C
  throwIfAborted?(): void
  /** I.e. `fetch` checks with `instanceOf` */
  signal?: AbortSignal
}

const {getPrototypeOf: $getPrototypeOf} = Object

function makeAbort() {
  const controller = new AbortController()
  , signal = signalize(controller.signal)  

  return {controller, signal}
}

function signalize(signal: AbortSignal) {
  // TODO Interruptable promise - via Race or manual wrap
  function signalize<C extends Cursor<any>>(cursor: C) {
    return abortize(signal, cursor)
  }

  // /* istanbul ignore next */
  // signalize.throwIfAborted =
  //@ts-ignore no declaration in @types/node 
  signal.throwIfAborted
  //@ts-ignore Branch for Node v18
  ? () => signal.throwIfAborted()
  // Branch for Node v16
  : () => {
    if (signal.aborted)
      //@ts-ignore in Node v18
      throw signal.reason ?? abortError
  }

  signalize.signal = signal

  const sign = new Proxy(signalize, {
    get(signalized, m) {
      const v = Reflect.get(signal, m)

      return v === undefined
      //@ts-ignore
      ? signalized[m]
      : v
    },
    getPrototypeOf() {
      return $getPrototypeOf(signal)
    }
  })

  return sign as Signalize & AbortSignal
}

function abortize<C extends Cursor<any>>(signal: AbortSignal, cursor: C) {
  function aborting() {
    //@ts-ignore in Node v16
    signal.removeEventListener("abort", aborting)
    return closeCursor(
      //@ts-expect-error //TODO Types of property 'close' are incompatible. Type 'undefined' is not assignable to type '() => any'
      cursor,
      // TODO Consider arg0 here
    )
  }

  //@ts-ignore in Node v16
  signal.addEventListener("abort", aborting)

  cursor.once?.("close", aborting)

  return cursor
}
