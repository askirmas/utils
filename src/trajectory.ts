import type { Dict } from "./ts-utils.types";

export {
  trajectoryGet,
  trajectorySet,
  trajectorySetMany
};

const numberRegex = /^[0-9]+$/
, {isArray: $isArray} = Array

// TODO
// type OwnKeys<T>
// = (T extends any[] ? number & keyof Extract<T, number> : never)
// | (T extends Dict ? string & keyof Extract<T, Dict> : never)

// type TrajectoriesOf<T extends any[]|Dict> = {
//   [
//     k in OwnKeys<T>
//   ]: `${
//     k | (T extends any[] ? "$" : never)
//   }${
//     ""
//     | (T[k] extends any[]|Dict ? `/${TrajectoriesOf<T[k]>}` : "")
//   }`
// }[OwnKeys<T>]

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
function trajectorySet<
  S extends Dict,
  // Tr extends TrajectoriesOf<S> = TrajectoriesOf<S>
>(
  source: S,
  traj: string,
  value: any
) {
  if (value === undefined)
    throw Error("Value should be defined")

  return trajectory(source, traj, value)
}

/** Delimiter is `/` */
function trajectoryGet<
  S extends Dict,
  // Tr extends TrajectoriesOf<S> = TrajectoriesOf<S>
>(
  source: S,
  traj: string,
) {
  return trajectory(source, traj)
}

function trajectory(
  source: Dict,
  traj: string,
  value?: any
) {
  if (!traj)
    throw Error("Empty traj")

  const parser = /([^\/]+)(?:\/?)/y
  , isGetMode = value === undefined

  let pointer: any = source
  , lastProp: undefined|string
  , step: ReturnType<typeof parser.exec>

  if (traj[0] === "/")
    parser.lastIndex = 1

  let lastIndex = -1
  try {
    while (
      lastIndex = parser.lastIndex,
      step = parser.exec(traj)
    ) {
      const prop = step[1]
      if (lastProp !== undefined) {
        const key = lastProp === "$" && $isArray(pointer)
        ? pointer.length - (isGetMode ? 1 : 0)
        : lastProp
        
        if (
          key === "constructor"
          || key === "__proto__"
          || key === "prototype"
        )
          throw Error(`Don't pollute "${key}"`)
        let next = pointer[key]

        if (isGetMode) {
          if (next === undefined)
            return
          pointer = next
        } else {
          if (!next || typeof next !== "object")
            next = pointer[key] = prop === "$" || numberRegex.test(prop) ? [] : {}
        }

        pointer = next
      }

      lastProp = prop
    }
  } catch (e) /* istanbul ignore next */ {
    throw e
  }

  if (lastIndex !== traj.length)
    throw Error(`Trajectory leftover: "${traj.slice(lastIndex)}"`)

  const prop = lastProp === "$" && $isArray(pointer) ? pointer.length - (isGetMode ? 1 : 0)
  : lastProp

  //istanbul ignore next: impossible
  if (prop === undefined)
    throw Error("Impossible achieved")

  if (isGetMode)
    return pointer[prop]

  if (value === null)
    delete pointer[prop]
  else
    pointer[prop] = value

  return source
}
