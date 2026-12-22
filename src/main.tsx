import { createRoot } from 'react-dom/client'
import { useState } from 'react'
import { Copy, Check } from 'lucide-react'
import '@fontsource-variable/inter/wght.css'
import './styles.css'
import { getProposal, order, type Stage } from './order'
import { Header, ScenarioPicker } from './Navigation'
import { Progress, Invoice } from './Overview'
import { Products } from './Products'

function OrderNumber() {
  const [feedback, setFeedback] = useState('')
  async function copyNumber() {
    try {
      await navigator.clipboard.writeText(order.number)
      setFeedback('Скопировано')
    } catch {
      setFeedback('Скопируйте номер вручную')
    }
    window.setTimeout(() => setFeedback(''), 2000)
  }

  return (
    <div className="number">
      <h1>Заявка №{order.number}</h1>
      <button className="icon-button" aria-label="Скопировать номер заявки" title="Скопировать номер" onClick={copyNumber}>
        {feedback === 'Скопировано' ? <Check /> : <Copy />}
      </button>
      <span className="feedback" role="status">{feedback}</span>
    </div>
  )
}

function App() {
  const [stage, setStage] = useState<Stage>('selection')
  const { items, count, total } = getProposal(stage)
  return (
    <>
      <Header />
      <main className="container">
        <div className="heading">
          <OrderNumber />
          <ScenarioPicker stage={stage} onChange={setStage} />
        </div>
        <div className="overview">
          <Progress stage={stage} count={count} onApprove={() => setStage('approved')} />
          <Invoice stage={stage} count={count} total={total} />
        </div>
        <Products key={stage} items={items} count={count} total={total} />
      </main>
    </>
  )
}

createRoot(document.getElementById('root')!).render(<App />)
