export {
  Done,
  DoneIterable,
}

const DoneSync = {"done": true as const, "value": undefined}
, Done = DoneSync as typeof DoneSync & Promise<typeof DoneSync>
, DoneIter: Iterator<unknown> & AsyncIterator<unknown> = {
  next: () => Done
}
, DoneIterable: typeof DoneIter & Iterable<unknown> & AsyncIterable<unknown> = {
  ...DoneIter,
  [Symbol.iterator]: () => DoneIter,
  [Symbol.asyncIterator]: () => DoneIter,
}
