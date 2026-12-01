export {
  $all,
};

async function $all<S extends Record<string, unknown>>(
  source: S,
  target = source as {[k in keyof S]: Awaited<S[k]>}
) {
  const promises: Array<Promise<void>> = []
  
  for (const key in source)
    promises.push((
      async () => void (target[key] = await source[key])
    )())

  await Promise.all(promises)

  return target
}
