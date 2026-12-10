import { Arg0, Fn } from "../types/fn.types";
import { Ever } from "../types/never.types";
import { nullish } from "../types/primitive.types";

export type Keys<T>
= T extends Fn ? Arg0<T>
: T extends readonly any[] ? number & keyof T
: T extends {get(arg0: infer A): any} ? A
: T extends {has(arg0: infer A): nullish|boolean} ? A
: T extends {readonly [k in infer K extends string]: any} ? K
: never

// TODO doesn't work
export type KeysWr<T>
= T extends Fn ? Arg0<T>
: T extends any[] ? number & keyof T
: T extends {get(arg0: infer A): any} ? A
: T extends {has(arg0: infer A): nullish|boolean} ? A
: T extends {[k in infer K extends string]: any} ? K
: never

export type Values<T, K extends Keys<T> = Keys<T>>
= T extends Fn ? (T extends (a0: K, a1: infer V)=> any ? V : never) 
: T extends {get(arg0: K): infer R} ? R
: T extends {set(arg0: K, arg1: infer V): any} ? V
: T extends {has(arg0: K): infer R} ? R
: Ever<K,
  //@ts-expect-error
  T[K]
>

export type ValuesMean<T, K extends Keys<T> = Keys<T>>
= T extends Fn ? (T extends (a0: K, a1: infer V)=> any ? V : never) 
: T extends {get(arg0: K): infer R} ? R
: T extends {set(arg0: K, arg1: infer V): any} ? V
: T extends {has(arg0: infer V extends K): any} ? V
: Ever<K,
  //@ts-expect-error
  T[K]
>
