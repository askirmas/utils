export = data
declare const data: {
  "type": "object",
  "required": ["MONGO_DB"],
  "properties": {
    "MONGO_DB": {"type": "string", "format": "uri", "pattern": "^mongo"}
  }
}
