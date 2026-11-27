import type { Dict } from "./ts-utils.types";

export {
  trajectoryGet,
  trajectorySet,
  trajectorySetMany
};

const numberRegex = /^[0-9]+$/

function trajectorySetMany(
  source: Dict,
  flat: Dict,
) {
  for (const k in flat) {
    trajectorySet(source, k, flat[k])
  }

  return source
}

/** Delimiter is `/` */
function trajectorySet(
  source: Dict,
  traj: string,
  value: any
) {
  if (!traj)
    throw Error("Empty traj")

  const parser = /([^\/]+)(?:\/?)/y

  let pointer: any = source
  , lastProp: undefined|string
  , step: ReturnType<typeof parser.exec>

  if (traj[0] === "/")
    parser.lastIndex = 1

  try {
    while (step = parser.exec(traj)) {
      const prop = step[1]
      if (lastProp !== undefined) {
        pointer = pointer[
          lastProp === "$" ? pointer.length
          : lastProp
        ] ??= prop === "$" || numberRegex.test(prop) ? [] : {}
      }

      lastProp = prop
    }
  } catch (e) /* istanbul ignore next */ {
    debugger
    throw e
  }

  const prop = lastProp === "$" ? pointer.length
  : lastProp

  if (value === null)
    delete pointer[prop]
  else
    pointer[prop] = value

  return source
}

function trajectoryGet(
  source: Dict,
  traj: string,
) {
  const parser = /([^\/]+)(?:\/?)/y

  let pointer: any = source
  , step: ReturnType<typeof parser.exec>

  while (step = parser.exec(traj)) {
    const prop = step[1]
    pointer = prop === "$" ? pointer[pointer.length - 1]
    : pointer[prop]

    if (!pointer || typeof pointer !== "object")
      return pointer
  }

  return pointer
}
