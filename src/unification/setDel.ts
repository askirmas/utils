import { Ever } from "../types/never.types";
import { del } from "./delete";
import { get } from "./get";
import { set } from "./set";
import { Keys, Values } from "./uni.types";

export {
  setDel
};

function setDel<T, K extends Keys<T> = Keys<T>>(source: T, key: K, val: null): undefined
function setDel<T, K extends Keys<T> = Keys<T>>(source: T, key: K, val?: undefined): Values<T, K>
function setDel<T, K extends Keys<T> = Keys<T>>(source: T, key: K, val: Values<T, K>): Values<T, K>
function setDel<
  T,
  K extends Keys<T> = Keys<T>,
  V extends null|Values<T, K> = null|Values<T, K>
>(
  source: T, key: K, val: V
): Exclude<V, null> | Ever<Extract<V, null>, undefined> {
  if (val === undefined)
    return get<T, K>(source, key)
  if (val === null) {
    //@ts-expect-error
    del<T, K>(source, key)
    //@ts-expect-error
    return undefined
  }

  //@ts-expect-error
  return set(source, key, val)
}
