const shelterKeys = [
  'shelter-dog',
  'shelter-cat-large',
  'shelter-cat',
  'shelter-cat-small',
  'iskra-cat-food',
  'kozhukhovo-dog-food',
]

export function productArticle(sku, databaseId) {
  const key = String(sku ?? '')
  const hit = /^hit-([1-8])$/.exec(key)
  if (hit) return 144130980 + Number(hit[1])

  const shelter = key.startsWith('help-') ? shelterKeys.indexOf(key.slice(5)) : -1
  if (shelter !== -1) return 144131001 + shelter

  if (/^[1-9]\d{0,5}$/.test(key)) return 144200000 + Number(key)

  const id = Number(databaseId)
  return Number.isInteger(id) && id > 0 && id <= 849999999 ? 150000000 + id : null
}
