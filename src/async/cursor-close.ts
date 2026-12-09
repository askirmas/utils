
export {
  closeCursor,
}

type Closable = Partial<{
  close: undefined|(() => any)
  return: undefined|(() => any)
  throw: undefined|((err?: any) => any)
}>

function closeCursor<C extends Closable>(c: C)
: C extends {close(): infer R} ? R
: C extends {return(): infer R} ? R
: undefined 
function closeCursor<C extends Closable>(c: C, _: undefined)
: C extends {close(): infer R} ? R
: C extends {return(): infer R} ? R
: undefined 
function closeCursor<C extends Closable>(c: C, err: any)
: C extends {throw(err?: any): infer R} ? R
: C extends {close(): infer R} ? R
: undefined 
function closeCursor<C extends Closable>(c: C, err?: any) {
  if (err) {
    if (typeof c.throw === "function")
      return c.throw(err)  
    else if (typeof c.close === "function")
      return c.close()

    return
  }

  if (typeof c.return === "function")
    return c.return()  
  else if (typeof c.close === "function")
    return c.close()

  return
}
