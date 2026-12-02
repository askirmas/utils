export type Ever<If, Then = If, Else = never> = [If] extends [never] ? Else : Then
export type IfNever<MaybeNever, Else = never> = Ever<MaybeNever, MaybeNever, Else>

export type IfKnown<If, Then = If, Else = never> = [unknown] extends [If] ? Else : Then
