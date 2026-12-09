export type jsonPrimitive = undefined|null|boolean|number|string|void
export type primitive = undefined|null|boolean|number|string|void|bigint|symbol
export type falsy = undefined|null|false|0|""|void
export type nullish = undefined|null
export type NonFalsy<T> = Exclude<T, falsy>
export type Nullable<T = never> = T | null | undefined