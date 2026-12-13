import { ObjectId } from "mongodb";
import { expectTs } from "../jest";
import { reparse } from "../json";
import type { Schema2Ts } from "../ts-utils.types";
import type { Arg0 } from "../types/fn.types";
import {
  pushErrors,
  validate,
  validateWithCoerce,
  validatorWithCoerceTypes
} from "./validate";

describe(validate.name, () => {
  describe("required and default", () => {
    it("with default", () => {
      const data = {}

      expectTs({
        "valid": validate({
          "type": "object",
          "required": ["r+d+", "r-d+"],
          "properties": {
            "r+d+": {"default": 1},
            "r-d+": {"default": 1}
          }
        }, data),
        data
      }).toStrictEqual({
        "valid": true,
        "data": {
          "r+d+": 1,
          "r-d+": 1
        }
      })
    })

    it("required without default", () => expectTs(() =>
      validate({
        "type": "object",
        "required": ["r+d-"],
      }, {}
    )).toThrow())
  })

  it("primitive + object", () => expectTs(validate(
    {
      "type": "array",
      "items": {
        "oneOf": [
          {"instanceof": "Date"},
          {"type": "number"}
        ]
      }
    },
    [new Date(), 123]
  )).toBe(true))
})

describe(pushErrors.name, () => {
  it("additionalProperties", () => {
    const errs: Arg0<typeof pushErrors> = {}

    try {
      validate(
        {
          "type": "object",
          "additionalProperties": false,
          "properties": {
            "a": {},
            "b": {}
          }
        },
        {
          "c": 1,
          "d": 1
        }
      )
    } catch (e: any) {
      pushErrors(errs, e.errors, "id")
    }

    expectTs(errs).toStrictEqual({
      "#/additionalProperties": {
        "must NOT have additional properties": {
          "values": new Set(["c", "d"]),
          "ids": new Set(["id"])
        }
      }
    })
  })

  it("type", () => {
    const errs: Arg0<typeof pushErrors> = {}
    , items = [
      {"str": {}},
      {"str": []},
      {"str": "1"},
      {"str": 1},
    ]

    for (let i = 0; i < items.length; i++)
      try {
        validate({
          "type": "object",
          "properties": {
            "str": {"type": "string"}
          }
        }, items[i]
        )
      } catch (e: any) {
        pushErrors(errs, e.errors, i)
      }

    expectTs(errs).toStrictEqual({
      "#/properties/str/type": {
        "must be string": {
          "ids": new Set([0, 1, 3]),
          "values": new Set([
            "[Object]",
            "[Array]",
            1
          ])
        }
      }
    })
  })

  it("sensitive", () => {
    const errs: Arg0<typeof pushErrors> = {}

    try {
      validate(
        {
          "type": "array",
          "items": {
            "type": "number"
          }
        },
        [
          1,
          "abc@gmail.com",
          "xyz@yahoo.com",
          "@@@"
        ]
      )
    } catch (e: any) {
      pushErrors(errs, e.errors, "id", probe => typeof probe === "string" && /^[^@]+@[^@]+$/.test(probe))
    }

    expectTs(errs).toStrictEqual({
      "#/items/type": {
        "must be number": {
          "ids": new Set(["id"]),
          "values": new Set([
            "<hidden>",
            "@@@"
          ])
        }
      }
    })
  })
})

describe("$ts", () => {
  it("Unknown `$ts` value", () => expectTs(() =>
    validate({"$ts": "abc",}, "abc")
  ).toThrow("$ts: unknown"))

  it("No coercion - negative", () => expectTs(() =>
    validate({"$ts": "Date",}, "abc")
  ).toThrow('data must pass "$ts" keyword validation'))

  it("No coercion - positive", () => expectTs(
    validate({"$ts": "Date",}, new Date())
  ).toBe(true))

  it("With coercion - positive", () => expectTs(
    validate({"$ts": "Date",}, new Date(), undefined, validatorWithCoerceTypes)
  ).toBe(true))

  describe("With coercion", () => {
    it("simple", () => {
      const schema = {
        "type": "object",
        "properties": {
          "date": {
            "type": ["object", "string"],
            "$ts": "Date",
          },
          "type": {
            "$ts": "ObjectId",
            "bsonType": "objectId"
          },
        }
      } as const
      , data: Schema2Ts<typeof schema, {
        "ObjectId": ObjectId
        "Date": Date
      }> = {
        "date": new Date("2022-01-01"),
        "type": ObjectId.createFromHexString("61dea4b08180f631f264e443")
      }
      , payload = reparse(data)

      validate(schema, payload, undefined, validatorWithCoerceTypes)

      expectTs(payload).toStrictEqual(data)
    })

    it("tricky", () => {
      const schema = {
        "type": "object",
        "properties": {
          "boolish": {
            "type": "array",
            "items": {"anyOf": [
              {"type": "null"},
              {"type": "boolean"}
            ]}
          },
          "oid": {
            "anyOf": [
              {"$ts": "ObjectId"},
              {
                "type": "array",
                "items": {"anyOf": [
                  {"$ts": "ObjectId"},
                  {"type": "boolean"},
                ]},
              }
            ]
          },
        }
      } as const
      , oid = new ObjectId()
      , payload = reparse({
        "boolish": ["", "false"],
        "oid": [oid, "false"]
      })

      validate(schema, payload, undefined, validatorWithCoerceTypes)

      expect(payload).toStrictEqual({
        "boolish": [null, false],
        "oid": [oid, false],
      })
    })
  })
})

describe("transform", () => {
  it("transform demo", () => {
    const schema = {
      "type": "object",
      "properties": {
        "strings": {
          "type": "array",
          "items": {
            "type": "string",
            "transform": ["toLowerCase"]
          },
        }
      }
    }

    const payload = {
      "strings": ["ABC", "123"]
    }

    validate(schema, payload);
    expectTs(payload).toStrictEqual({
      "strings": ["abc", "123"]
    })
  })
})

describe("cleanup empty", () => {
  it("demo", () => {
    const schema = {
      "type": "object",
      "additionalProperties": {
        "type": "number",
        "cleanupEmpty": true,
      }
    }
    , payload = {
      "a": "",
      "b": "1",
    }

    validateWithCoerce(schema, payload)
    expect(payload).toStrictEqual({
      "b": 1,
    })
  })

  it("reapplication", () => {
    const schema = {
      "type": "object",
      "additionalProperties": {
        "type": "number",
        "cleanupEmpty": true,
      }
    }
    , payload = {
      "a": "",
      "b": "1",
    }

    const schemaStr0 = JSON.stringify(schema)
    validateWithCoerce(schema, payload)
    const schemaStr1 = JSON.stringify(schema)
    validateWithCoerce(schema, payload)
    const schemaStr2 = JSON.stringify(schema)

    expectTs({
      "mutatesFirst": schemaStr0 !== schemaStr1,
      "immutatesSecond": schemaStr1 === schemaStr2,
    }).toStrictEqual({
      "mutatesFirst": true,
      "immutatesSecond": true,
    })
  })

  it.todo("cover")
})
