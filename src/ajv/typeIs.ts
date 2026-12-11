export {
  typeIs
}

const {isArray: $isArray} = Array

/** intersection */
function typeIs<S extends string>(
  type: undefined|S|readonly S[],
  probe: S|readonly S[]
) {
  if (!type)
    return false

  if (typeof type === "string") {
    return type === probe || $isArray(probe) && probe.includes(type)
  }

  if (typeof probe === "string")
    return type.includes(probe)

  //@ts expect-error
  const set: Set<S> = /*probe._set ||=*/ new Set(probe)

  for (let t = type.length; t-->0;)
    if (set.has(type[t]))
      return true

  return false
}
