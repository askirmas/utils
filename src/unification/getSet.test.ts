import { forIn } from "../object/forIn";
import { getSet } from "./getSet";

describe(getSet.name, () => {
  forIn({
    "primitive null": [[null, 1], undefined],
    "primitive string": [["string", 1], undefined],
    "fn(1)": [[sum, 1], 1],
    "fn(1, undefined) === (1)": [[sum, 1, undefined], 1],
    "fn(2)": [[sum, 1, 2], 3],
    "object 1=get": [[{"a": 1}, "a"], 1],
    "object 1=get, undefined not counted": [[{"a": 1}, "a", undefined], 1],
    "object 2=set": [[{"a": 1}, "a", 2], 2],
    "object 1+null=delete": [[{"a": 1}, "a", null], undefined],
    "array 1=get": [[["a"], 0], "a"],
    "array 2=set": [[["a"], 0, "b"], "b"],
    "array 1+null=delete": [[["a"], 0, null], undefined],
    "map 1=get": [[new Map([["a", 0]]), "a"], 0],
    "map 2=set": [[new Map([["a", 0]]), "a", 1], 1],
    "map 1+null=delete": [[new Map([["a", 0]]), "a", null], undefined],
    "set 1=get": [[new Set(["a"]), "a"], true],
    "set 2=set": [[new Set(["a"]), "b", true], true],
    "set 1+null=delete": [[new Set(["a"]), "a", null], undefined],
    "set 1+falsy=delete": [[new Set(["a"]), "a", 0], undefined],
  } as const, ([args, exp], title) => it(title, () => {
    //@ts-expect-error
    const result = getSet(...args)
    , checkWrite = typeof args[0] !== "function" && args.length === 3 ? true : undefined
    , check = checkWrite && getSet(
      // @ts-expect-error
      ...args.slice(0, args.length - 1)
    )

    expect({result, check}).toStrictEqual({
      "result": exp,
      "check": checkWrite && exp
    })
  }))

  function sum() {
    let sum = 0
    for (let a = arguments.length; a-->0;)
      sum += arguments[a]

    return sum
  }
})
