import type { Ever } from "./never.types"

export type Fn<A extends any[] = any[], R = any> = (...args: A) => R
export type Return<F extends Fn> = Awaited<ReturnType<F>>
export type IfReturn<F> = Ever<Return<Extract<F, Fn>>>

export type Arg<N extends number, F extends Fn> = Parameters<F>[N]
export type Arg0<F extends Fn> = Parameters<F>[0]
export type Arg1<F extends Fn> = Parameters<F>[1]
export type Arg2<F extends Fn> = Parameters<F>[2]
export type Arg3<F extends Fn> = Parameters<F>[3]
