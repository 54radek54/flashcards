import React, { useState } from 'react'
import { cardKey, shuffle } from './helpers'
import { getDueCards } from '../logic/srs'

export default function FlashcardSession({ deck, cardStates, onUpdateCard, onMarkWrong, onBack }) {
  const [cards, setCards] = useState(() => shuffle(getDueCards(
    deck.cards.map(c => ({ ...c, dueDate: cardStates[cardKey(c)].dueDate }))
  )))
  const [index, setIndex] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [missed, setMissed] = useState([])

  const current = cards[index]
  const total = cards.length
  const progress = ((index + 1) / total) * 100

  function rate(known) {
    if (!flipped || !current) return
    if (known) onUpdateCard(cardKey(current), true)
    else {
      onMarkWrong(cardKey(current))
      setMissed(prev => [...prev, current])
    }
    setFlipped(false)
    setIndex(i => i + 1)
  }

  if (!current) return (
    <div className="session-done">
      <div className="done-card">
        <h2 className="done-title">{total ? 'Sesja ukończona!' : 'Brak fiszek do powtórki'}</h2>
        <p className="done-sub">{deck.name}</p>
        <p className="done-detail">Odłożone: {total - missed.length} · Do powtórzenia: {missed.length}</p>
        {missed.length > 0 && <button className="btn-retry" onClick={() => {
          setCards(shuffle(missed)); setMissed([]); setIndex(0)
        }}>Powtórz nieopanowane ({missed.length})</button>}
        <button className="btn-study done-restart" onClick={onBack}>Wróć do działu</button>
      </div>
    </div>
  )

  return (
    <div className="study">
      <div className="study-topbar">
        <button className="btn-back" onClick={onBack}>← Wyjdź</button>
        <div className="study-progress-wrap">
          <div className="study-progress-bar"><div className="study-progress-fill" style={{ '--deck-color': deck.color, width: `${progress}%` }} /></div>
          <span className="study-progress-label">{index + 1} / {total}</span>
        </div>
      </div>
      <div className="study-main">
        <p className="study-deck-name">{deck.emoji} {deck.name} · Fiszki</p>

        <button type="button" className={`flashcard-container flash-flip ${flipped ? 'flipped' : ''}`}
          onClick={() => setFlipped(f => !f)} style={{ '--deck-color': deck.color }}>
          <span key={index} className="flashcard-inner">
            <span className="flashcard-front" aria-hidden={flipped}>
              <span className="card-side-label">Zagadnienie</span>
              <span className="card-stem">{current.topic}</span>
              <span className="card-tap-hint">Odwróć, aby zobaczyć definicję</span>
            </span>
            <span className="flashcard-back" aria-hidden={!flipped}>
              <span className="card-side-label">Definicja</span>
              <span className="card-text">{current.answer}</span>
              <span className="card-tap-hint">Odwróć, aby wrócić do zagadnienia</span>
            </span>
          </span>
        </button>

        {flipped ? (
          <div className="answer-buttons visible">
            <button className="btn-answer btn-wrong" onClick={() => rate(false)}>Jeszcze nie</button>
            <button className="btn-answer btn-correct" onClick={() => rate(true)}>Wiem</button>
          </div>
        ) : <p className="hint-text">Po odwróceniu oceń, czy pamiętasz definicję.</p>}
      </div>
    </div>
  )
}
