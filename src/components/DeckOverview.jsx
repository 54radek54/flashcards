import React from 'react'
import { cardKey } from './helpers'

export default function DeckOverview({ deck, cardStates, onBack, onResetDeck, onRescheduleCard, onStart }) {
  const now = Date.now()
  const enriched = deck.cards.map(c => ({ ...c, ...cardStates[cardKey(c)] }))
  const due = enriched.filter(c => c.dueDate <= now).length
  const learned = enriched.filter(c => c.repetitions >= 1).length
  const scope = deck.id === 'flash-all' ? 'fiszek we wszystkich działach' : `fiszek w dziale „${deck.name}”`

  return (
    <div className="deck-overview">
      <button className="btn-back" onClick={onBack}>← Powrót</button>

      <div className="deck-hero" style={{ '--deck-color': deck.color }}>
        <span className="deck-hero-emoji">{deck.emoji}</span>
        <h1 className="deck-hero-title">{deck.name}</h1>
        <div className="deck-hero-stats">
          <div className="hero-stat"><span className="hero-stat-n">{deck.cards.length}</span><span className="hero-stat-l">Wszystkich</span></div>
          <div className="hero-stat"><span className="hero-stat-n">{due}</span><span className="hero-stat-l">Do powtórki</span></div>
          <div className="hero-stat"><span className="hero-stat-n">{learned}</span><span className="hero-stat-l">Poznane</span></div>
        </div>
        <div className="flash-deck-actions">
          <button className="btn-study" onClick={onStart} disabled={!due}>Uruchom fiszki ({due})</button>
          {!due && <p>Na teraz wszystko powtórzone. Możesz poczekać na kolejny termin albo zacząć od nowa.</p>}
          <button className="btn-reset-hero" onClick={() => {
            if (window.confirm(`Wyzerować postęp ${scope}? Wszystkie te karty wrócą do nauki. Tej zmiany nie można cofnąć.`)) onResetDeck()
          }}>↺ Resetuj postęp {deck.id === 'flash-all' ? 'wszystkich fiszek' : 'działu'}</button>
        </div>
      </div>

      <div className="card-list-section" style={{ marginTop: 20 }}>
        <h2 className="section-title">Wszystkie fiszki</h2>
        <p className="card-list-hint">Kliknij kartę aby dodać ją do powtórki</p>
        <div className="card-list">
          {deck.cards.map(card => {
            const state = cardStates[cardKey(card)]
            const isDue = state && state.dueDate <= Date.now()
            const isMastered = state && state.repetitions >= 3
            return (
              <div
                key={cardKey(card)}
                className={`card-list-row ${isMastered ? 'mastered' : isDue ? 'due' : 'upcoming'} clickable`}
                onClick={() => onRescheduleCard(cardKey(card))}
                title="Kliknij aby ustawić do powtórki teraz"
              >
                <div className="card-row-content">
                  <p className="card-row-q">{card.topic ?? card.question}</p>
                  {card.correct && card.options?.length > 0 && (
                    <p className="card-row-a">
                      Odp: <strong>{card.correct}</strong>
                      {') ' + card.options['ABCD'.indexOf(card.correct)]}
                    </p>
                  )}
                </div>
                <div className="card-row-actions">
                  <span className="card-row-badge">{isMastered ? '✓' : isDue ? '●' : '○'}</span>
                  <span className="card-reschedule-btn">↺</span>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
