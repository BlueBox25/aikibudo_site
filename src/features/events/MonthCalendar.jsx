import { useMemo } from 'react'
import { cx } from '../../ui/cx'
import { MONTHS, WEEKDAYS, formatRange, monthWeeks, toIso } from './dates'
import EventCard from './EventCard'
import styles from './events.module.css'

/** Month view only: `month` is `{ year, month }` with a zero-based month. */
export default function MonthCalendar({ events, month, onMonth, onOpen }) {
  const { year, month: m } = month
  const weeks = useMemo(() => monthWeeks(year, m, events), [year, m, events])
  const today = toIso(new Date())

  const inMonth = useMemo(() => {
    const from = toIso(new Date(year, m, 1))
    const to = toIso(new Date(year, m + 1, 0))
    return events.filter((e) => e.dateStart <= to && e.dateEnd >= from)
  }, [events, year, m])

  const go = (delta) => {
    const d = new Date(year, m + delta, 1)
    onMonth({ year: d.getFullYear(), month: d.getMonth() })
  }
  const goToday = () => {
    const now = new Date()
    onMonth({ year: now.getFullYear(), month: now.getMonth() })
  }

  return (
    <div>
      <div className={styles.toolbar}>
        <h3 className={styles.monthName} aria-live="polite">
          {MONTHS[m]} {year}
        </h3>
        <div className={styles.nav}>
          <button type="button" className={styles.navBtn} onClick={goToday}>
            Azi
          </button>
          <button type="button" className={styles.navBtn} onClick={() => go(-1)} aria-label="Luna anterioară">
            ‹
          </button>
          <button type="button" className={styles.navBtn} onClick={() => go(1)} aria-label="Luna următoare">
            ›
          </button>
        </div>
      </div>

      <div className={styles.calendar}>
        <div className={styles.weekdays} aria-hidden="true">
          {WEEKDAYS.map((day) => (
            <span key={day}>{day}</span>
          ))}
        </div>

        {weeks.map((week) => (
          <div
            key={week.key}
            className={styles.week}
            style={{ '--lanes': Math.max(week.lanes, 1) }}
          >
            {week.days.map((day, i) => (
              <span
                key={day.getDate()}
                className={cx(styles.day, day.getMonth() !== m && styles.outside)}
                style={{ gridColumn: i + 1 }}
              >
                <span className={cx(styles.dayNo, toIso(day) === today && styles.today)}>
                  {day.getDate()}
                </span>
              </span>
            ))}

            {week.bars.map((bar) => (
              <button
                type="button"
                key={bar.event.id}
                className={cx(
                  styles.bar,
                  bar.continuesBefore && styles.openStart,
                  bar.continuesAfter && styles.openEnd,
                )}
                style={{ gridColumn: `${bar.col} / span ${bar.span}`, gridRow: bar.lane + 2 }}
                title={bar.event.title}
                aria-label={`${bar.event.title}, ${formatRange(bar.event.dateStart, bar.event.dateEnd)}`}
                onClick={() => onOpen(bar.event)}
              >
                <span className={styles.barText}>{bar.event.title}</span>
              </button>
            ))}
          </div>
        ))}
      </div>

      {inMonth.length === 0 ? (
        <p className={styles.empty}>Niciun eveniment anunțat în această lună.</p>
      ) : (
        /* Narrow screens cannot fit titles in the grid, so they list them here. */
        <div className={styles.monthList}>
          {inMonth.map((event) => (
            <EventCard key={event.id} event={event} onOpen={onOpen} />
          ))}
        </div>
      )}
    </div>
  )
}
