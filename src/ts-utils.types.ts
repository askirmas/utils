export type SubKeys<T1, T2> = {
  [K in Extract<keyof T1, keyof T2>]: T1[K] extends T2[K] ? K : never
}[Extract<keyof T1, keyof T2>]
export type SubType<T1, T2> = Pick<T1, SubKeys<T1, T2>>

export type IfSame<T1, T2, Then = T1, Else = never>
= () => T1 extends () => T2 ? () => T2 extends () => T1 ? Then
: Else : Else

export type KeysOf<T, V> = {[K in keyof T]: T[K] extends V ? K : never}[keyof T]  

export type ReKey<S, M extends {[s in keyof S]?: string}> = {
  [n in Exclude<M[keyof M], undefined>]: S[Extract<KeysOf<M, n>, keyof S>]
}

export type Entry<S extends Dict> = {[k in keyof S]: [k, S[k]]}[keyof S]

export type jsonPrimitive = undefined|null|boolean|number|string|void
export type falsy = undefined|null|false|0|""|void
export type NonFalsy<T> = Exclude<T, falsy>
// TODO Conider intead of string - `declare const kind: unique symbol`
export type Id<EntityName extends string, Base = string> = Base & {["__entity_key__"]: EntityName}

export type ReplaceNull<T, R> = Ever<Extract<T, null>, Exclude<T, null> | R, T>

/** @see `Replace<>`, `ReplaceItems<>`, `Merge<>`, `UnMerge<>`, `Extend<>` */
export type Replace<Source, Replacement extends {[S in keyof Source]?: unknown}>
= Omit<Source, keyof Replacement> & Replacement
/** @see `Replace<>`, `ReplaceItems<>`, `Merge<>`, `UnMerge<>`, `Extend<>` */
export type ReplaceItems<Source extends any[], Replacement extends {[S in keyof Source[number]]?: unknown}>
= Array<Replace<Source[number], Replacement>>
/** @see `Replace<>`, `ReplaceItems<>`, `Merge<>`, `UnMerge<>`, `Extend<>` */
export type Extend<Source, Mergement extends {[S in keyof Source]?: unknown}>
= Omit<Source, keyof Mergement> & {[k in Extract<keyof Mergement, keyof Source>]?: Source[k] | Mergement[k]}
export type UnMerge<Source, UnMergement extends {[S in keyof Source]?: unknown}>
= Omit<Source, keyof UnMergement> & {[k in Extract<keyof UnMergement, keyof Source>]?: Exclude<Source[k], UnMergement[k]>}
export type Append<T, Up> = T & Omit<Up, keyof T>
/** @see `Replace<>`, `ReplaceItems<>`, `Merge<>`, `UnMerge<>`, `Extend<>` */
export type Merge<Source, Extension extends {[S in keyof Source]?: unknown}>
= Omit<Source, keyof Extension> & {[k in Extract<keyof Extension, keyof Source>]?: Source[k] & Extension[k]}

export type ItemOf<A> = Exclude<A, any[]>
| (Extract<A, any[]> extends Array<infer T> ? T : never)

export type Fn<A extends any[] = any[], R = any> = (...args: A) => R
export type Return<F extends Fn> = Awaited<ReturnType<F>>
export type IfReturn<F> = Ever<Return<Extract<F, Fn>>>

export type Itered<I extends AsyncIterable<any>> = I extends AsyncIterable<infer T> ? T : I extends Iterable<infer T> ? T : never
export type MaybeIterable<I extends AsyncIterable<any>> = I extends AsyncIterable<infer T> ? T[] : I extends Iterable<infer T> ? T[] : I
export type AnyIterable<T> = AnyOf2<Iterable<T>, AsyncIterable<T>>

export type Dict<V = unknown, K extends string = string> = {[k in K]: V}
export type DictRO<V = unknown, K extends string = string> = {readonly [k in K]: V}
export type ReadonlyDict<V = unknown, K extends string = string> = {readonly [k in K]: V}

export type Arg<N extends number, F extends Fn> = Parameters<F>[N]
export type Arg0<F extends Fn> = Parameters<F>[0]
export type Arg1<F extends Fn> = Parameters<F>[1]
export type Arg2<F extends Fn> = Parameters<F>[2]
export type Arg3<F extends Fn> = Parameters<F>[3]

export type Part<T> = {[K in keyof T]: undefined | T[K]}
export type PartSub<T> = {[K in keyof T]?: T[K]}
export type Partest<T> = {[K in keyof T]?: undefined | null | T[K]}
export type PartBinary<T> = T | {[k in keyof T]?: never}

export type PickOnly<T, K extends keyof T> = Pick<T, K> & {[k in Exclude<keyof T, K>]?: never}
export type OmitStrict<T, K extends keyof Extract<T, AnyObject>> = Omit<Extract<T, AnyObject>, K> | Exclude<T, AnyObject>

export type Mutate<Source, Target> = Target & {
  [k in Exclude<keyof Source, keyof Target>]?: never|Source[k]
}

export type ExtractObject<T> = Exclude<T, jsonPrimitive|Fn|readonly any[]>
export type ExtractNonObject<T> = Extract<T, jsonPrimitive|Fn|readonly any[]>

export type OneOf2<T1, T2> = ExtractNonObject<T1>
| ExtractNonObject<T2>
| Ever<
    ExtractObject<T1>,
    Ever<
      ExtractObject<T2>,
      ExtractObject<T1> & {[k in Exclude<keyof ExtractObject<T2>, keyof ExtractObject<T1>>]?: undefined},
      ExtractObject<T1>
    >
  >
| Ever<
  ExtractObject<T2>,
  Ever<
    ExtractObject<T1>,
    ExtractObject<T2> & {[k in Exclude<keyof ExtractObject<T1>, keyof ExtractObject<T2>>]?: undefined},
    ExtractObject<T2>
  >
>

export type AnyOf2<T1, T2> = (T1 & T2) | OneOf2<T1, T2>

export type AnyOf<Ts extends any[]> = Ts extends [infer T1, infer T2, ...infer Tail]
? AnyOf2<T1, AnyOf<[T2, ...Tail]>>
: Ts[number]

export type OneOf<Ts extends any[]> = Ts extends [infer T1, infer T2, ...infer Tail]
? OneOf2<T1, OneOf<[T2, ...Tail]>>
: Ts[number]

export type Nullable<T = never> = T | null | undefined

export type Project<Schema> = {[k in "_id"|keyof Schema]?: 0|1}
export type ProjectDeep<Schema> = {[k in keyof Schema]?: null
  | (0|1) | {
    /** For overrides in full */
    ["*"]?: never
    /** Possible hint for default  applier */
    ["+"]?: never
  }
  | (
    Extract<Schema[k], any[]> extends (infer T)[] ? ProjectDeep<T> : {}
  ) & (
    Ever<
      Extract<
        Exclude<Schema[k], any[]>, AnyObject>,
        ProjectDeep<
          Extract<Exclude<Schema[k], any[]>, AnyObject>
        >,
        {}
      >
  )
}
& {
  /** For overrides in full */
  ["*"]?: 0|1
  /** Possible hint for default  applier */
  ["+"]?: 0|1
}

export type ProjectStrict<Schema> = {[k in keyof Schema]?: 0}|{[k in keyof Schema]?: 1}
export type ProjectWithPropsStrict<Schema> = {[k in keyof Schema]?: 0} | (
  {[k in keyof Schema]?: 1}
  & {[k in string]?: 1 | keyof Schema}
)

export type ProjectionStrict<S, P extends ProjectWithPropsStrict<S>> = 0 extends P[keyof P]
? Omit<S, keyof P>
: Pick<S, Extract<keyof P, keyof S>> & {
  [k in Exclude<keyof P, keyof S>]: P[k] extends keyof S ? S[P[k]] : never
}

/** Opposite to `Readonly<T>` */
export type WriteAble<T> = {-readonly [k in keyof T]: T[k]}
export type Projection<Schema, Project> = WriteAble<Pick<Schema,
  Extract<
    Exclude<keyof Schema,
      {
        [k in keyof Project]: Project[k] extends 0 ? k : never
      }[keyof Project]
    >,
    IfNever<
      {
        [k in keyof Project]: Project[k] extends 0 ? never : k
      }[keyof Project],
      keyof Schema
    >
  >
>>

export type Promisable<T> = T | Promise<T>

export type EmptyObject = Record<never, never>
export type AnyObject = Record<string, any>
export type AnyReadonlyObject = {readonly [k: string]: any}

export type Ever<If, Then = If, Else = never> = [If] extends [never] ? Else : Then
export type IfNever<MaybeNever, Else = never> = Ever<MaybeNever, MaybeNever, Else>

export type IfKnown<If, Then = If, Else = never> = [unknown] extends [If] ? Else : Then

export type DeepPartial<T> = T extends AnyObject ? {[K in keyof T]?: DeepPartial<T[K]>} : T

type RequireWeak<T, K extends string> = Omit<T, K> & {[k in Extract<K, keyof T>]-?: Exclude<T[k], undefined>}
export type Require<T, K extends keyof T = keyof T> = Omit<T, K> & {[k in K]-?: Exclude<T[k], undefined>}
export type RequireUnd<T, K extends keyof T = keyof T> = Omit<T, K> & {[k in K]-?: T[k]|undefined}
export type RequireNonNullable<T, K extends keyof T = keyof T> = Omit<T, K> & {[k in K]-?: NonNullable<T[k]>}
export type Optional<T, K extends keyof T = keyof T> = Omit<T, K> & Partial<Pick<T, K>>
export type Partize<T, K extends keyof T> = Omit<T, K> & Partest<Pick<T, K>>
export type PartUndef<T> = {[k in keyof T]?: undefined | T[k]}
export type Unpart<T> = {[k in keyof T]: Exclude<T[k], undefined>}

export type Defined<T> = Exclude<T, undefined>

export type Lens<S, Tr extends Readonly<string[]>> = Tr extends readonly [infer K, ...infer Etc]
? (K extends keyof NonNullable<S>
  ? Lens<NonNullable<S>[K], Extract<Etc, string[]>>
  : never
)
: S

export type RecordND<Keys extends string[], V> = Keys extends readonly [infer K, ...infer Etc]
? {[k in Extract<K, string>]: RecordND<Extract<Etc, string[]>, V>}
: V

export type Methods<T> = Pick<T, {[k in keyof T]: T[k] extends Fn ? k : never}[keyof T]>

export type AndArray<T> = T | T[]

export type OrArray<T> = T
// Weird union resolving
// | (T extends Array<infer Item> ? Item : T[])
| Extract<T, any[]>[number] | Exclude<T, any[]>[]

export type OrArrayRO<T> = T
// Weird union resolving
// | (T extends Array<infer Item> ? Item : T[])
| Extract<T, any[]>[number] | readonly Exclude<T, any[]>[]


export type SugarQuery<T extends Dict> = {
  [K in keyof T]?: T[K]
  | ({} extends Pick<T, K> ? null : never)
  | Exclude<T[K], undefined>[]
  // TODO reuse Query
}

export type QueryProp<T> = T
| Extract<T, any[]>[number]
| (T extends (infer I)[] ? PartSub<{"$elemMatch": QueryProp<I>}> : never)
// Query sugar
| Exclude<T, undefined>[]
| (T extends string ? RegExp : never)
// | ({} extends Pick<T, k> ? null : never)
| (undefined extends T ? null : never)
| (
  PartSub<{
    /** @see https://www.mongodb.com/docs/v5.0/reference/operator/query/type/#available-types */
    "$type": "objectId"|"string"|"null"|"array"|"bool"|"date"|"int"|"long"|"decimal"
  }>
  // & $size
  & PartSub<Record<"$eq"|"$ne", NonNullable<
    | T
    | Extract<T, any[]>[number]
  >>>
  & PartSub<Record<"$in"|"$nin", NonNullable<(
    | T
    | Extract<T, any[]>[number]
  )>[]>>
  & (T extends undefined|number|string ? PartSub<Record<"$gt"|"$gte"|"$lt"|"$lte", Extract<T, number|string>>> : {})
  & (T extends string ? PartSub<{
    "$regex": string|RegExp
    "$options": string
  }> : {})
)

/** @todo Relate with [query.schema.json](./query.schema.json) */
export type Query<T extends Dict, queryable extends keyof T = keyof T> = Omit<T, queryable> & {
  [k in queryable]?: QueryProp<T[k]>
  | ({} extends Pick<T, k> ? null : never)
}

// type ObjWithTrajs<T extends Dict> = T
// & {[k in string & keyof T]:
//   T[k] extends any[] ? {[m in `${k}.${string & Exclude<keyof T[k], keyof Array<any>>}`]: T[k][number]}
//   : T[k] extends Dict ? {
//     [s in string & keyof T[k]]: {[traj in `${k}.${s}`]: T[k][s]}
//   }[string & keyof T[k]]
//   : {}
// }[string & keyof T]

export type DbQuery<T extends Dict> = Query<T> & Partial<{
  "$and": Query<T>[]
  "$or": Query<T>[]
  "$nor": Query<T>[]
  // "$text"
  // "$where"
  "$comment": string
}>

/** @todo Relate with [selectParams.schema.json](./selectParams.schema.json) */
export type SelectParams<
  Entity extends AnyObject,
  sortable extends keyof Entity = keyof Entity | "_id"
> = Partest<{
  "$limit": number
  "$skip": number
  "$hint": string | {[k in keyof Entity | "_id"]?: 1|-1|string}
  "$sort": {[k in sortable]?: 1|-1}
  "$project": 0|1|Ever<Entity, {[k in keyof Entity | "_id"]?: 0|1}>
}>

export type JsonSchemaMeta = {
  "writeOnly": boolean
  "readOnly": boolean

  "identifier": boolean
  "key": boolean
  "sign": boolean
  
  "queryable": boolean
  "modifiable": boolean

  "virtual": boolean
  "responseOnly": boolean
  "internal": boolean
  
  "$limit": boolean|number
  "$skip": boolean
  "$sort": boolean
  "$project": boolean
}

export type JsonSchema = Partial<JsonSchemaMeta & {
  "type": string|readonly string[]
  "$ref": string
  "$ts": string
  "const": any
  "default": any
  "enum": readonly any[]
  "required": readonly string[]
  "properties": {[k in string]: undefined|boolean|JsonSchema}
  "minProperties": number
  "minLength": number
  "additionalProperties"?: undefined|boolean|JsonSchema
  "patternProperties"?: {[p in string]: JsonSchema}
  // propertyNames
  "anyOf": readonly JsonSchema[]
  "allOf": readonly JsonSchema[]
  "oneOf": readonly JsonSchema[]
  "if": JsonSchema
  "then": JsonSchema
  "else": JsonSchema
  "definitions": {[k in string]: undefined|boolean|JsonSchema}
  "deprecated"?: boolean
}>

export type Schema2Ts<S extends JsonSchema, Voc extends Record<string, any> = {}, Root extends JsonSchema = S>
= S extends {"$ts": string} ? Voc extends {[v in S["$ts"]]: infer T} ? T : never
: S extends {"$ts": string[]} ? Voc extends {[v in S["$ts"][number]]: infer T} ? T : never
: S extends {"const": any} ? S["const"]
// add if&&then || else
: (S extends {"enum": any[]} ? S["enum"][number] : unknown)
& (
  (
    S extends {"type": Array<infer Type> | infer Type}
    ? | ("string" extends Type ? string : never)
      | ("number" extends Type ? number : never)
      | ("integer" extends Type ? number : never)
      | ("boolean" extends Type ? boolean : never)
      | ("null" extends Type ? null : never)
      | ("object" extends Type
        ? RequireWeak<
          S extends {"properties": infer P}
          ? (
            {
              [k in keyof P]?
              //@ts-ignore :(
              : Schema2Ts<P[k], Voc, Root>
            }
          )
          : S extends {"additionalProperties": infer A}
          //@ts-ignore
          ? {[p in
            S extends {"propertyNames": infer N}
            //@ts-ignore
            ? Extract<Schema2Ts<N, Voc, Root>, string>
            : string
            //@ts-ignore
          ]?: Schema2Ts<A, Voc, Root>}
          : Dict
        , 
        //@ts-expect-error
          S extends {readonly "required": readonly (infer R)[]}
          ? R
          : never
        > : never
      ) 
      | (
        "array" extends Type
        //@ts-ignore :(
        ? (S extends {"items": infer I} ? Schema2Ts<I, Voc, Root>: unknown)[]
        : never
      )
    : unknown
  )
  & (
    // Actually it is wrong expression
    S extends {"anyOf": readonly unknown[]}
    //@ts-ignore :(
    ? AnyOf<SchemaTuple2TsTuple<S["anyOf"], Voc, Root>>
    : unknown
  )
  & (
    S extends {"oneOf": readonly unknown[]}
    ? //@ts-ignore :(
      OneOf<SchemaTuple2TsTuple<S["oneOf"], Voc, Root>>
      // Schema2Ts<S["oneOf"], Voc, Root>
    : unknown
  )
  & (
    S extends {readonly "$ref": `#/${infer defPath}`}
    ? Schema2Ts<
      //@ts-ignore
      JsonPoint<Root, defPath>,
      Voc,
      Root
    >
    : unknown
  )
)

type JsonPoint<
  S extends AnyObject,
  Path extends string
>
= Path extends `${infer First}/${infer Etc}` ? (
  // S[Root] extends AnyObject ?
    JsonPoint<S[First], Etc>
  // : never
)
: S[Path]

export type SchemaTuple2TsTuple<X extends JsonSchema[], Voc extends Dict, Root extends JsonSchema> = X extends [infer First, ...infer Tail] 
//@ts-ignore
? [Schema2Ts<First, Voc, Root>, ...SchemaTuple2TsTuple<Tail, Voc, Root>]
: []

export type DeepReadonly<T>
= T extends any[]
? readonly DeepReadonly<T[number]>[]
// TODO Consider : T extends (...args: any) => any ? T
// TODO Consider : T extends abstract new (...args: any) => any ? T
: T extends Dict<any>
? {readonly [k in keyof T]: DeepReadonly<T[k]>}
: T

export type DeepWriteable<T>
= T extends any[]
? DeepWriteable<T[number]>[]
// TODO Consider : T extends (...args: any) => any ? T
// TODO Consider : T extends abstract new (...args: any) => any ? T
:  T extends Dict<any>
? {-readonly [k in keyof T]: DeepWriteable<T[k]>}
: T

// TODO
// export type DeepWriteable<T>
// = Ever<Extract<T, any[]>, DeepWriteable<Extract<T, any[]>>[]>
// | Extract<T, primitive> 
// | Ever<Extract<T, abstract new (...args: any) => any>, T>
// | Ever<Extract<T, (...args: any) => any>, T>
// | Ever<Exclude<T, primitive|any[]|((...args: any) => any)|(abstract new (...args: any) => any)>, {
//   -readonly [k in keyof Exclude<T, primitive|any[]|((...args: any) => any)|(abstract new (...args: any) => any)>]: DeepWriteable<Exclude<T, primitive|any[]|((...args: any) => any)|(abstract new (...args: any) => any)>[k]>
// }>

// : T extends abstract new (...args: any) => any ? T
// : T extends AnyObject
// ? {-readonly [k in keyof T]: DeepWriteable<T[k]>}
// : T

/** @see https://github.com/askirmas/ts-swiss/blob/f57519f09ff29956b9eea28bde98193492d2323c/types/tuple.d.ts#L4 */
export type Tuple<T, Length extends number, Required extends boolean, Acc extends unknown[] = []> = Length extends Acc["length"]
? Acc
: Tuple<T, Length, Required,
  Required extends true
  ? [T, ...Acc]
  : [T?, ...Acc]
>

export type TupleSimple<L extends number, T = any, Buffer extends any[] = []> = number extends L ? never
: Buffer["length"] extends L ? Buffer : TupleSimple<L, T, [...Buffer, T]>

export type Dec<x extends number> = Tuple<never, x, true> extends [unknown, ...infer A] ? A["length"] : never

export type JsonPrimitive = null | boolean | number | string;
export type JsonObject = {[k: string]: JsonPrimitive | JsonPrimitive[] | JsonObject[] | JsonObject};
export type Json = JsonPrimitive | JsonPrimitive[] | JsonObject[] | JsonObject
/** @see https://github.com/askirmas/ts-swiss/blob/0288559fd0b56cfc542a36eaaa559e60a2508495/types/object.d.ts#L57 */
export type RequiredKeys<T> = { [K in keyof T]-?:
  ({} extends { [P in K]: T[K] } ? never : K)
}[keyof T]

/** @see https://github.com/askirmas/ts-swiss/blob/0288559fd0b56cfc542a36eaaa559e60a2508495/types/object.d.ts#L61 */
export type OptionalKeys<T> = { [K in keyof T]-?:
  ({} extends { [P in K]: T[K] } ? K : never)
}[keyof T]

/** @see https://github.com/askirmas/ts-swiss/blob/0288559fd0b56cfc542a36eaaa559e60a2508495/types/utils.d.ts#L8C1-L12C9 */
export type UnionToIntersection<Union> = (
  Union extends any ? (argument: Union) => void : never
) extends (argument: infer Intersection) => void
? Intersection
: never;

export type Intersect<T1 extends AnyObject, T2 extends AnyObject>
= Pick<T1, Extract<keyof T1, keyof T2>>
& Pick<T2, Extract<keyof T2, keyof T1>>

export type Leaves<T, Delimiter extends string = ".">
= T extends jsonPrimitive ? never
: T extends readonly (infer R)[] ? Leaves<R, Delimiter>
: T extends AnyObject ? { [K in keyof T]:
  // Extract<K, string>
  | `${
    Extract<K, string>}${Leaves<T[K]> extends never ? ""
    : T[K] extends string ? ""
    //@ts-ignore
    : `${Delimiter}${Leaves<T[K]>}`
  }`
}[keyof T] : never

// export type Leaves<T, Delimiter extends string = ".">
// = (T extends readonly (infer R)[] ? Leaves<R, Delimiter> : never)
// | (T extends Dict & infer D ? {[k in string & keyof D]:
//   Ever<
//     Leaves<D[k], Delimiter>,
//     `${k}${Delimiter}${Leaves<D[k], Delimiter>}`,
//     k
//   >
// }[string & keyof D] : never)

export type Paths<T, Delimiter extends string = ".">
= (T extends readonly (infer R)[] ? Paths<R, Delimiter> : never)
| (T extends Dict & infer D ? {[k in string & keyof D]:
  k
  | Ever<Exclude<D[k], jsonPrimitive>,
    `${k}${Delimiter}${Paths<Exclude<D[k], jsonPrimitive>, Delimiter>}`
  >
}[string & keyof D] : never)

export type Trajectories<T> = ReadonlyArray<keyof T | readonly [keyof T, ...string[]]>
//TODO Works not bad but not good 
// type TrajectoriesDeep<T> = Array<{[k in keyof T]: [k?, ...(T[k] extends Dict ? TrajectoriesDeep<T[k]>[number] : [])]}[keyof T]>

export type Values<T> = Extract<T, AnyObject>[keyof Extract<T, AnyObject>]

export type DeepValues<S, D extends number> = 0 extends D ? S
: 1 extends D ? S[keyof S]
: DeepValues<S[keyof S], Dec<D>>

export type DeepGet<S, K extends readonly string[]>
= K extends [] ? S
: K extends readonly [string & infer Key, ...infer Etc]
? (
  S extends {[k in string & Key]?: infer Next}
  ? (
    Etc extends [] ? Next
    : DeepGet<Next, Extract<Etc, readonly string[]>>
  )
  : never
) 
: never

export type IndexNames<Map extends Record<string, AnyObject>, ALLOW_EXPERIMENTAL extends boolean = false> = {
  [k in keyof Map]: Map[k] extends {"experimental": boolean} ? (
    true extends ALLOW_EXPERIMENTAL
    ? k
    : never
  )
  : Map[k] extends {"deprecated": boolean} ? never
  : k
}[keyof Map]

export type List<T> = {value?: T, n?: List<T>}

export type ObjectFromEntries<E extends readonly (readonly [any, any])[]> = UnionToIntersection<
  {[i in number & keyof E]: {
    [k in E[i][0]]: E[i][1]
  }}[number]
>
