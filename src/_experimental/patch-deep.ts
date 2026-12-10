const {isArray: $isArray} = Array
, unknownMark: unique symbol = Symbol()

export {
  patchDeep
}

// TODO Consider `target` 3rd arg
function patchDeep<Source>(
  source: Source,
  patch: Shredded<Source>
): Source {
  const simpleAssign = patchDeepHelper(source, patch, unknownMark)

  if (simpleAssign !== unknownMark)
    return simpleAssign as Source

  const merged = ($isArray(source) ? [] : {}) as Source

  let isSource = true
  , isPatch = true

  for (const key in source) {
    //@ts-expect-error Type 'Shredded<Source>' is not assignable to type 'object'
    if (!(key in patch && patch[key] !== undefined)) {
      merged[key] = source[key]
      isPatch = false
      continue
    }
    
    const sourceValue = source[key]
    , patchValue = patch[key]
    , simpleAssign = patchDeepHelper(sourceValue, patchValue, unknownMark)
    , resultValue = simpleAssign !== unknownMark ? simpleAssign
    : patchDeep(sourceValue,
      //@ts-expect-error
      patchValue
    )

    if (resultValue !== undefined)
      //@ts-expect-error
      merged[key] = resultValue

    isSource = isSource && resultValue === sourceValue
    isPatch = isPatch && resultValue === patchValue 
  }

  for (const key in patch) {
    //@ts-expect-error Type 'Source' is not assignable to type 'object'.
    if (key in source)
      continue

    const patchValue = patch[key]

    if (patchValue === null)
      continue
    
    //@ts-expect-error
    merged[key] = patchValue
    isSource = false
  }

  return isSource ? source
  : isPatch ? patch as Source
  : merged
}

function patchDeepHelper<S, P, U>(source: S, patch: P, unknown: U) {
  switch (patch) {
    case undefined:
    //@ts-expect-error
    case source:
      return source
    case null:
      return 
  }

  if (
    typeof patch !== "object"
    || $isArray(source) !== $isArray(patch)
  )
    return patch

  return unknown
}
