import { Dict } from "../ts-utils.types"

export {
  deleteUndefined
}

function deleteUndefined<T extends Dict>(assoc: T) {
  for (const key in assoc)
    if (assoc[key] === undefined)
      delete assoc[key]

  return assoc as Omit<T, {
    [k in keyof T]: T[k] extends undefined ? k : never
  }[keyof T]>
}
