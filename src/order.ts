import order from '../materials/order.json'

export { order }
export type Item = (typeof order.items)[number]

export const stages = [
  { id: 'received', label: 'Принята', title: 'Заявка принята' },
  { id: 'selection', label: 'Подбор товаров', title: 'Подбираем товары' },
  { id: 'review', label: 'Согласование', title: 'Проверьте предложение' },
  { id: 'approved', label: 'Согласована', title: 'Заявка согласована' },
] as const
export type Stage = (typeof stages)[number]['id']

export function getProposal(stage: Stage) {
  const items = order.items.map((item) => {
    if (stage === 'received') {
      return {
        ...item, status: 'pending', supplierName: null, supplierSku: null,
        unitPriceKopecks: null, lineTotalKopecks: null, shippingEta: null,
      }
    }
    if (item.status === 'pending' && (stage === 'review' || stage === 'approved')) {
      return { ...item, status: 'unavailable' }
    }
    return item
  })
  const matched = items.filter(item => item.status === 'matched')
  return {
    items,
    count: matched.length,
    total: matched.reduce((sum, item) => sum + (item.lineTotalKopecks ?? 0), 0),
  }
}

const price = new Intl.NumberFormat('ru-RU', {
  style: 'currency', currency: order.currency, minimumFractionDigits: 0,
})

export function money(kopecks: number) {
  return price.format(kopecks / 100)
}

export function positions(n: number) {
  if (n % 100 >= 11 && n % 100 <= 14) return 'позиций'
  if (n % 10 === 1) return 'позицию'
  if ([2, 3, 4].includes(n % 10)) return 'позиции'
  return 'позиций'
}
