import type { StreamOptions } from "stream"
import { Done, DoneIterable } from "../iter/const"
import type { Arg0, Return } from "../types/fn.types"
import { assignAsyncSymbol } from "./async-symbol"
import { makeChannel } from "./channel"
import { closeCursor } from "./cursor-close"
import type { Cursor } from "./cursor.type"

export {
  parallel
}

/** Name would be better if 'merge' related */
function parallel<T>(
  cursors: readonly Cursor<T>[], // TODO Iterable<Cursor<T>>
  {
    highWaterMark = 2 * cursors.length
  } = {} as Partial<{
    /** 
     * Specifies a total number of objects. is a threshold, not a limit: it dictates the amount of data that a stream buffers before it stops asking for more data. It does not enforce a strict memory limitation in general
     * @see https://nodejs.org/api/stream.html#buffering
     */
    "highWaterMark": StreamOptions<any>["highWaterMark"]
  }
  >
) {
  // Fast opt out until it is an array
  if (!cursors.length)
    return DoneIterable as ReturnType<typeof assignAsyncSymbol<typeof paralleled>>

  if (highWaterMark < 1)
    highWaterMark = 1

  const channel = makeChannel<IteratorResult<T>>(highWaterMark)

  let count = 0
  , closing = false
  , err: any
  , started = false

  const paralleled = {
    next,
    "throw": close,
    "return": close,
  } as AsyncIterator<T>
  
  return assignAsyncSymbol(paralleled)

  function close(err?: Arg0<typeof stop>) {
    if (!closing) {
      closing = true
      Promise.allSettled(cursors.map(c => closeCursor(
        //@ts-expect-error //TODO how?!  Types of property 'close' are incompatible. Type 'undefined' is not assignable to type '() => any' 
        c
      )))
      stop(err)
    }

    return Done
  }

  function start() {
    if (started)
      return

    started = true
    const {length} = cursors
    if (!length)
      return stop()

    // TODO even async iterator on cursor
    for (let c = 0; c < length; c++)
    // Yes, dangling promise
      startCursor(cursors[c])

    return true as const
  }

  async function startCursor(cursor: Cursor<T>) {
    count++
    try {
      let pointer = cursor[Symbol.asyncIterator]()
      , next: Return<typeof pointer["next"]>

      while (next = await pointer.next()) {
        if (closing || next.done)
          break

        await channel.push(next)

        // istanbul ignore next: Later
        if (closing)
          break
      }
    } catch (e) {
      err ||= e
      await close(err)
    } finally {
      await closeCursor(
        //@ts-expect-error //TODO huh...
        cursor
      )
    }

    count--

    if (count <= 0) {
      stop()
    }
  }

  function next() {
    start()

    if (err)
      throw err

    // istanbul ignore next: Later
    if (closing)
      return Done

    return channel.next()
  }

  function stop(err?: Arg0<typeof channel.close>) {
    channel.close(err)
  }
}
