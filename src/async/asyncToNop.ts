export {
  iterToNop
};

async function iterToNop(iterator: Iterable<any>|AsyncIterable<any>) {
  for await (const _ of iterator) {}
}