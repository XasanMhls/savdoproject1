export function docId(value) {
  return value?._id ? String(value._id) : String(value?.id || '');
}

export function toPlain(doc) {
  if (!doc) return null;
  const obj = typeof doc.toObject === 'function' ? doc.toObject() : doc;
  const { _id, __v, ...rest } = obj;
  return { id: String(_id), ...rest };
}
