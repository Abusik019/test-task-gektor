import { useEffect, useRef, useState } from 'react'
import { Building2, Check, ChevronDown, SlidersHorizontal, X } from 'lucide-react'
import logo from './logo.svg'
import { order, stages, type Stage } from './order'

export function Header() {
  const dialog = useRef<HTMLDialogElement>(null)
  const { payer } = order
  return (
    <header>
      <div className="container topbar">
        <div className="brand"><img src={logo} alt="" />СнабПро</div>
        <span className="caption">Кабинет покупателя</span>
        <button className="profile" onClick={() => dialog.current?.showModal()} aria-haspopup="dialog">
          <span className="building"><Building2 size={19} /></span>
          <span className="company">{payer.name}</span>
          <span className="mobile-only">Реквизиты</span>
          <ChevronDown size={16} />
        </button>
        <dialog ref={dialog} aria-labelledby="payer-title" onClick={event => {
          if (event.target === dialog.current) dialog.current.close()
        }}>
          <div className="details">
            <div className="dialog-heading">
              <h2 id="payer-title">Реквизиты покупателя</h2>
              <button className="icon-button" aria-label="Закрыть" onClick={() => dialog.current?.close()}><X /></button>
            </div>
            <dl>
              <dt>Плательщик</dt><dd>{payer.name}</dd>
              <dt>ИНН</dt><dd>{payer.inn}</dd>
              <dt>КПП</dt><dd>{payer.kpp}</dd>
              <dt>Адрес</dt><dd>{payer.address}</dd>
              <dt>Эл. почта</dt><dd>{payer.email}</dd>
            </dl>
            <p>{payer.note}</p>
          </div>
        </dialog>
      </div>
    </header>
  )
}

interface ScenarioProps {
  stage: Stage
  onChange: (stage: Stage) => void
}

export function ScenarioPicker({ stage, onChange }: ScenarioProps) {
  const [open, setOpen] = useState(false)
  const picker = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    function closeOutside(event: PointerEvent) {
      if (!picker.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', closeOutside)
    return () => document.removeEventListener('pointerdown', closeOutside)
  }, [open])

  function close() {
    setOpen(false)
    trigger.current?.focus()
  }

  return (
    <div className="picker" ref={picker} onKeyDown={event => {
      if (event.key === 'Escape' && open) close()
    }} onBlur={event => {
      if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false)
    }}>
      <button ref={trigger} className="demo" aria-expanded={open} onClick={() => setOpen(!open)}>
        <SlidersHorizontal size={16} />
        <span>Демо<span className="wide-only">-режим</span></span>
        <ChevronDown size={15} />
      </button>
      {open && (
        <div className="options" role="group" aria-label="Этап заявки">
          <p>Показать этап заявки</p>
          {stages.map(({ id, label }) => (
            <button key={id} aria-pressed={stage === id} onClick={() => { onChange(id); close() }}>
              {label}{id === 'selection' && ' (9 из 10)'}
              {stage === id && <Check size={17} />}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
