import { useState } from 'react'
import { ArrowRight, Clock3, Search, SearchX, Truck, X } from 'lucide-react'
import { money, type Item } from './order'

function ProductRow({ item }: { item: Item }) {
  const { clientName, quantity, unit, supplierName, supplierSku, unitPriceKopecks, lineTotalKopecks, shippingEta } = item
  const unavailable = item.status === 'unavailable'
  const eta = shippingEta?.replace('-', '–').replace(' после оплаты', '').replace(/рабочих (дня|дней)/, 'раб. $1')
  return (
    <tr>
      <td className="index">{item.id}</td>
      <th scope="row" className="requested">
        <span className="mobile-only">Ваша позиция №{item.id}</span>
        {clientName}
      </th>
      <td className="offer">
        <ArrowRight className="connection" size={17} />
        <span className="mobile-only">Предложение поставщика</span>
        {supplierName ? (
          <>{supplierName}<small>{supplierSku}</small></>
        ) : (
          <>
            <span className="pending">{unavailable ? <X size={15} /> : <Clock3 size={15} />}
              {unavailable ? 'Нет предложений' : 'Ожидает подбора'}
            </span>
            <small>В сумму не входит</small>
          </>
        )}
      </td>
      <td className="quantity"><span className="mobile-only">Кол-во</span>{quantity} {unit}</td>
      <td className="price"><span className="mobile-only">Цена за ед.</span>{unitPriceKopecks === null ? '—' : money(unitPriceKopecks)}</td>
      <td className="sum"><span className="mobile-only">Сумма</span>{lineTotalKopecks === null ? '—' : money(lineTotalKopecks)}</td>
      <td className="eta">
        <span className="mobile-only"><Truck size={16} />Отгрузка</span>
        {eta ? <>{eta}<small>после оплаты</small></> : '—'}
      </td>
    </tr>
  )
}

interface ProductsProps {
  items: Item[]
  count: number
  total: number
}

export function Products({ items, count, total }: ProductsProps) {
  const [filter, setFilter] = useState('all')
  const [query, setQuery] = useState('')
  const remaining = items.some(item => item.status === 'unavailable') ? 'unavailable' : 'pending'
  const filters = [
    { id: 'all', label: 'Все', value: items.length },
    { id: 'matched', label: 'Подобраны', value: count },
    { id: remaining, label: remaining === 'pending' ? 'В подборе' : 'Без предложения', value: items.length - count },
  ]
  const visible = items.filter(item => {
    if (filter !== 'all' && item.status !== filter) return false
    const text = [item.clientName, item.supplierName, item.supplierSku].join(' ')
    return text.toLowerCase().includes(query.trim().toLowerCase())
  })

  return (
    <section className="panel products" aria-labelledby="products-title">
      <div className="toolbar">
        <h2 id="products-title">Позиции заявки</h2>
        <div className="filters" role="group" aria-label="Статус позиции">
          {filters.map(({ id, label, value }) => (
            <button type="button" key={id} aria-pressed={filter === id} onClick={() => setFilter(id)}>
              {label} <span>{value}</span>
            </button>
          ))}
        </div>
        <label className="search">
          <Search size={17} />
          <input type="text" aria-label="Поиск по названию или артикулу" placeholder="Поиск по позициям" value={query} onChange={event => setQuery(event.target.value)} />
          {query && <button className="icon-button" aria-label="Очистить поиск" onClick={() => setQuery('')}><X size={16} /></button>}
        </label>
      </div>
      <table aria-labelledby="products-title">
        <thead>
          <tr>
            <th className="index" scope="col">№</th>
            <th className="requested" scope="col">Ваша позиция</th>
            <th className="offer" scope="col">Предложение поставщика</th>
            <th className="quantity" scope="col">Кол-во</th>
            <th className="price" scope="col">Цена за ед.</th>
            <th className="sum" scope="col">Сумма</th>
            <th className="eta" scope="col">Отгрузка</th>
          </tr>
        </thead>
        <tbody>
          {visible.map(item => <ProductRow key={item.id} item={item} />)}
        </tbody>
      </table>
      {!visible.length && (
        <div className="empty" role="status">
          <SearchX size={26} />
          <h3>Позиций не найдено</h3>
          <button onClick={() => { setQuery(''); setFilter('all') }}>Сбросить поиск и фильтр</button>
        </div>
      )}
      {count > 0 && (
        <div className="total">
          <span>Итого по всей заявке <small>Подобрано {count} из {items.length}</small></span>
          <strong>{money(total)}</strong>
        </div>
      )}
    </section>
  )
}
