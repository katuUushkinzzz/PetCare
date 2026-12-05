import { products } from './products'
import { catalogProducts } from './catalogProducts'

export const productById = new Map([
  ...products.map(product => ['hit-' + product.id, product]),
  ...catalogProducts.map(product => [product.id, product]),
])

export function parseProductId(id) {
  return /^\d+$/.test(id) ? Number(id) : id
}
