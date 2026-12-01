
export {
  closeCursor,
}

function closeCursor<Closable>(c: Closable)
: Closable extends {close(): infer R} ? R
: Closable extends {return(): infer R} ? R
: undefined 
function closeCursor<Closable>(c: Closable, err: any)
: Closable extends {throw(err?: any): infer R} ? R
: Closable extends {close(): infer R} ? R
: undefined 
function closeCursor<Closable>(c: Closable, err?: any) {
  if (err) {
    //@ts-expect-error
    return c.throw?.(err) ?? c.close?.()
  }

  //@ts-expect-error
  return c.close?.() ?? c.return?.()
}
