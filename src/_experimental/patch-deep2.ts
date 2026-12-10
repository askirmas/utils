import { isArray } from "util";
import type { Partest } from "../ts-utils.types";

export {
  patchDeep2 as patchDeep2
}

const {isArray: $isArray} = Array

function patchDeep2<T>(
  source: T,
  patch: Partest<T>,
  target: Partial<T> = source
) {
  if (target !== source)
    for (let s in source)
      target[s] = source[s]

  for (const p in patch) {
    const cmd = patch[p]

    if (cmd === undefined)
      continue

    if (cmd === null) {
      delete target[p]
      continue
    }

    if (typeof cmd !== "object") {
      let cur = target[p]
      if (!$isArray(cur)) {
        target[p] = cmd
        continue
      }

      const prev = source[p]
      if (cur === prev && target !== source)
        //@ts-expect-error
        cur = target[p] = cur.slice()

      //@ts-expect-error
      cur.push(cmd)
      continue
    } else if ($isArray(cmd)) {
      let cur = target[p]
      if (!isArray(cur)) {
        //@ts-expect-error
        target[p] = cmd.toSpliced(0, 0, cur)
        continue
      }

      const prev = source[p]
      if (cur === prev && target !== source) {
        //@ts-expect-error
        target[p] = [
          cur,
          cmd,
        ].flat()
        continue
      } else {
        cur.push.apply(cur, cmd)
        continue
      }
    } else {
      let cur = target[p]
      const prev = source[p]
      if (!isArray(cur)) {
        //@ts-expect-error
        target[p] = patchDeep2(cur, cmd,
          cur === prev && target !== source
          ? {}
          : undefined
        )
        continue
      }

      if (cur === prev && target !== source)
        //@ts-expect-error
        cur = target[p] = cur.slice()

      //@ts-expect-error
      cur.push(cmd)
    }
  }

  return target
}