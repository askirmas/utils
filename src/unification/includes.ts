import { ValuesMean } from "./uni.types";

export {
  includes
};

function includes<T>(
  source: T,
  val: ValuesMean<T>
) {
  if (!source)
    return

  if (typeof source !== "object") {
    if (typeof source === "function")
      return
    return source === val
  }

  //@ts-expect-error
  if (typeof source.includes === "function")
    //@ts-expect-error
    return source.includes(val)
  
  if (
    //@ts-expect-error
    typeof source.has === "function"
    //@ts-expect-error
    && typeof source.get !== "function"
    //@ts-expect-error
    && typeof source.set !== "function"
  )
    //@ts-expect-error
    return source.has(val)
  
  if (
    //@ts-expect-error
    typeof source.values === "function"
  ) {
    try {
      //@ts-expect-error
      for (const item of source.values())
        if (val === item)
          return true

      return false
    } finally {}
  }

  for (const key in source) {
    if (val === source[key])
      return true
  }

  return false
}
