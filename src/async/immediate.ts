export {
  immediate,
};

async function immediate() {
  return new Promise(resolve => setImmediate(resolve))
}
