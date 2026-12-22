import { Check, Download, FileClock } from 'lucide-react'
import { money, order, positions, stages, type Stage } from './order'
import artwork from './parcels.svg'
import pdf from '../materials/invoice-demo.pdf?url'

interface ProgressProps {
  stage: Stage
  count: number
  onApprove: () => void
}

export function Progress({ stage, count, onApprove }: ProgressProps) {
  const step = stages.findIndex(s => s.id === stage)
  const description = {
    received: 'Получили список из 10 позиций. Дальше проверим наличие и цены у поставщиков. От вас пока ничего не требуется.',
    selection: 'Уточняем цену и срок отгрузки для тройника DN160/110. Пока от вас ничего не требуется.',
    review: 'Для тройника DN160/110 нет предложений. Проверьте цены и подтвердите остальные 9 позиций.',
    approved: 'Вы подтвердили 9 позиций без тройника DN160/110. Сроки отгрузки отсчитываются после оплаты. В демо платить не нужно.',
  }

  return (
    <section className="panel progress" aria-label="Ход обработки" aria-live="polite">
      <img className="artwork" src={artwork} alt="" />
      <div className="intro">
        <div className="status-heading">
          <h2>{stages[step]?.title}</h2>
          {stage === 'selection' && <span className="count">{count} из {order.items.length}</span>}
        </div>
        <p>{description[stage]}</p>
        {stage === 'review' && <button className="approve" onClick={onApprove}>Подтвердить 9 позиций</button>}
      </div>
      <ol className="steps">
        {stages.map(({ id, label }, i) => {
          const done = i < step || stage === 'approved'
          return (
            <li key={id} className={done ? 'done' : i === step ? 'active' : ''} aria-current={i === step ? 'step' : undefined}>
              <span className="point">{done ? <Check size={14} strokeWidth={3} /> : i > step ? i + 1 : null}</span>
              {label}
            </li>
          )
        })}
      </ol>
    </section>
  )
}

export function Invoice({ stage, count, total }: { stage: Stage, count: number, total: number }) {
  if (!count) {
    return (
      <section className="panel invoice waiting">
        <FileClock size={32} />
        <h2>Счёт пока не готов</h2>
        <p>Когда поставщики подтвердят цены, здесь появятся сумма и счёт на подобранные товары.</p>
      </section>
    )
  }
  return (
    <section className="panel invoice" aria-label="Счёт">
      <div className="bill-label">
        <h2>Сумма по счёту</h2>
        <span className="payment">{order.paymentStatus === 'unpaid' ? 'Не оплачен' : 'Оплачен'}</span>
      </div>
      <strong>{money(total)}</strong>
      <p>За {count} {positions(count)}{stage === 'selection' && '. Итог может измениться'}</p>
      <a className="download" href={pdf} download={order.invoice.filename} title={`Счёт №${order.invoice.number}`}>
        <Download size={19} />Скачать счёт <span>PDF</span>
      </a>
      <small>Учебный счёт{stage !== 'selection' && ' на дату подбора'}, не для оплаты</small>
    </section>
  )
}
