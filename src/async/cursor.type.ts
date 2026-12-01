import type { OneOf2 } from "../ts-utils.types"

export type {
  Cursor
}

type Cursor<T, R = unknown> = {
  [Symbol.asyncIterator](): AsyncIterator<T, R>
}
& OneOf2<
  Pick<AsyncIterator<T, R>, "next"|"return">,
  {
    next(): Promise<T | null>
    close(): Promise<unknown>
  } & Pick<NodeJS.EventEmitter, "once">
>
