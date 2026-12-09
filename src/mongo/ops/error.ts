import { BulkWriteOperationError, MongoBulkWriteError, WriteError } from "mongodb"
import { forIn } from "../../object/forIn"

export {
    prettifyMongoError
}

const {
  setPrototypeOf: $setPrototypeOf,
  defineProperties: $defineProperties,
} = Object
, {
  isArray: $isArray,
} = Array

/**
 * @internal
 * @example
 * ```typescript
 * try {
 *   return await collection.updateMany(...)
 * } catch (err) {
 *   throw prettifyMongoError(error, collection.collectionName, new Error())
 * }
 * ```
 */
function prettifyMongoError(
  error: any,
  collectionName: string,
  error4stack: Error
) {
  const common = {
    "errmsg": error.errmsg,
    "stack": $setPrototypeOf(error4stack, MongoBulkWriteError).stack,
    "collection": collectionName
  }

  let errors: any[] = error.errors || []

  switch (true) {
    case (
      error.codeName === "DocumentValidationFailure"
      || error.errmsg === "Document failed validation"
    ): {

      const errs = error.writeErrors || {"err": error}
      , writeErrors = (!$isArray(errs) ? [errs] : errs) as WriteError[]
      , {length} = writeErrors

      errors = writeErrors

      for (let w = 0; w < length; w++)
        errors[w] = prettifyBulkError(writeErrors[w].err)

      try {
        $defineProperties(error, forIn({
          // ...prettifyBulkError(error),
          ...errors[0],
          ...errors.length > 1 && {errors},
          ...common,
        }, value => ({value, "enumerable": true})))
      } catch {

      }

      break
    }
  }

  return error
}

const EMPTY_OBJECT = {}
function prettifyBulkError(err: BulkWriteOperationError) {
  const {
    op,
    "errInfo": {
      details,
      ...errEtc
    } = EMPTY_OBJECT as Partial<typeof err["errInfo"]>,
  } = err || EMPTY_OBJECT as Partial<typeof err>

  if (err)
    //@ts-expect-error
    delete err.errInfo

  return {
    // ...etc,
    ...errEtc,
    ...details,
    op
  }
}
