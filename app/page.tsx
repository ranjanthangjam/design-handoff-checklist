'use client'

import { useEffect, useMemo, useState } from 'react'

type Category = {
  id: string
  title: string
  items: string[]
}

const categories: Category[] = [
  {
    id: 'states',
    title: 'UI States',
    items: [
      'Empty states include clear guidance and a primary action',
      'Loading states use skeletons or indicators without layout shift',
      'Error states explain what went wrong and how to recover',
      'Success and confirmation feedback are defined for key actions',
    ],
  },
  {
    id: 'responsive',
    title: 'Responsive & Layout',
    items: [
      'Tested at mobile (375px), tablet, and desktop breakpoints',
      'Long text strings, names, and numbers wrap or truncate cleanly',
      'Primary actions stay reachable without awkward scrolling',
      'Spacing and alignment follow a consistent grid rhythm',
    ],
  },
  {
    id: 'accessibility',
    title: 'Accessibility',
    items: [
      'Text and interactive controls meet WCAG AA contrast ratios',
      'Focus states are visible for keyboard navigation',
      'Touch targets are at least 44x44px on mobile',
      'Color is never the sole indicator of status or errors',
    ],
  },
  {
    id: 'handoff',
    title: 'Design Tokens & Handoff',
    items: [
      'Colors, typography, and spacing map to existing design tokens',
      'Reusable components are detached only when intentional',
      'Interactive flows include edge cases and permission states',
      'Annotations clarify copy rules, animations, and breakpoints',
    ],
  },
]

const filters = [
  { id: 'all', label: 'All' },
  { id: 'states', label: 'States' },
  { id: 'responsive', label: 'Responsive' },
  { id: 'accessibility', label: 'Accessibility' },
  { id: 'handoff', label: 'Handoff' },
]
const storageKey = 'pre-handoff-checklist-v1'

export default function Page() {
  const [checkedItems, setCheckedItems] = useState<Set<string>>(() => new Set())
  const [activeFilter, setActiveFilter] = useState('all')
  const [hasRestored, setHasRestored] = useState(false)
  const [showResetMessage, setShowResetMessage] = useState(false)
  const totalItems = useMemo(
    () => categories.reduce((total, category) => total + category.items.length, 0),
    [],
  )
  const completedCount = checkedItems.size

  useEffect(() => {
    try {
      const savedItems = JSON.parse(sessionStorage.getItem(storageKey) ?? '[]')
      if (Array.isArray(savedItems)) {
        setCheckedItems(new Set(savedItems.filter((item): item is string => typeof item === 'string')))
      }
    } catch {
      setCheckedItems(new Set())
    } finally {
      setHasRestored(true)
    }
  }, [])

  useEffect(() => {
    if (!hasRestored) return
    try {
      sessionStorage.setItem(storageKey, JSON.stringify([...checkedItems]))
    } catch {
      // Keep the checklist interactive if browser storage is unavailable.
    }
  }, [checkedItems, hasRestored])

  useEffect(() => {
    if (!showResetMessage) return
    const timeout = window.setTimeout(() => setShowResetMessage(false), 2200)
    return () => window.clearTimeout(timeout)
  }, [showResetMessage])

  function toggleItem(itemId: string) {
    setCheckedItems((previous) => {
      const next = new Set(previous)
      if (next.has(itemId)) next.delete(itemId)
      else next.add(itemId)
      return next
    })
  }

  function resetChecklist() {
    if (checkedItems.size === 0) return
    setCheckedItems(new Set())
    setShowResetMessage(true)
  }

  return (
    <main className="checklist-page">
      <div className="checklist-shell">
        <header className="checklist-hero">
          <p className="checklist-eyebrow">Design review companion</p>
          <h1>Pre-Handoff &amp; Design Critique Checklist</h1>
          <p className="checklist-subtitle">
            Open-source checklist — built for the design community and versioned on GitHub.
          </p>
          <p className="checklist-intro">
            A practical last pass for UX and product designers. Catch missing states, accessibility gaps, and token mismatches before critique or developer handoff.
          </p>
        </header>

        <section className="checklist-progress-card" aria-label="Checklist progress">
          <div className="checklist-progress-topline">
            <span className="checklist-progress-title">Your progress</span>
            <span className="checklist-count" aria-live="polite">
              {completedCount} of {totalItems} complete
            </span>
          </div>
          <div
            className="checklist-progress-track"
            role="progressbar"
            aria-label="Checklist completion"
            aria-valuemin={0}
            aria-valuemax={totalItems}
            aria-valuenow={completedCount}
          >
            <div
              className="checklist-progress-fill"
              style={{ width: `${(completedCount / totalItems) * 100}%` }}
            />
          </div>
          <div className="checklist-progress-bottomline">
            <span className="checklist-completion-copy" aria-live="polite">
              {completedCount === totalItems
                ? 'Ready for a thoughtful handoff.'
                : completedCount === 0
                  ? 'A clear handoff starts here.'
                  : `${totalItems - completedCount} ${totalItems - completedCount === 1 ? 'item' : 'items'} left to review.`}
            </span>
            <button className="checklist-reset" type="button" onClick={resetChecklist}>
              Reset Checklist
            </button>
          </div>
        </section>

        <nav className="checklist-tabs" aria-label="Filter checklist categories">
          {filters.map((filter) => (
            <button
              key={filter.id}
              className="checklist-tab"
              type="button"
              aria-pressed={activeFilter === filter.id}
              onClick={() => setActiveFilter(filter.id)}
            >
              {filter.label}
            </button>
          ))}
        </nav>

        <div className="checklist-groups">
          {categories
            .filter((category) => activeFilter === 'all' || activeFilter === category.id)
            .map((category) => {
              const completedInCategory = category.items.filter((item, index) =>
                checkedItems.has(`${category.id}-${index}`),
              ).length

              return (
                <section className="checklist-group" key={category.id}>
                  <div className="checklist-group-heading">
                    <h2>{category.title}</h2>
                    <span>{completedInCategory} / {category.items.length}</span>
                  </div>
                  <ul className="checklist-items">
                    {category.items.map((item, index) => {
                      const itemId = `${category.id}-${index}`
                      const isChecked = checkedItems.has(itemId)

                      return (
                        <li key={itemId}>
                          <label className={`checklist-item${isChecked ? ' is-checked' : ''}`}>
                            <input
                              className="checklist-checkbox"
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => toggleItem(itemId)}
                            />
                            <span>{item}</span>
                          </label>
                        </li>
                      )
                    })}
                  </ul>
                </section>
              )
            })}
        </div>

        <footer className="checklist-footer">
          <span>Made by Ranjan Thangjam</span>
          <a href="mailto:ranjan.thangjam@gmail.com">ranjan.thangjam@gmail.com</a>
        </footer>
      </div>
      <div className={`checklist-toast${showResetMessage ? ' is-visible' : ''}`} role="status">
        Checklist reset
      </div>
    </main>
  )
}
