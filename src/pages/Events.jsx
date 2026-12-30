import { useCallback, useMemo, useState } from 'react'
import { Container, ErrorState, LoadingState, Section, SectionHeading } from '../ui'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useEvents } from '../features/events/useEvents'
import { fromIso, splitEvents, toIso } from '../features/events/dates'
import EventCard from '../features/events/EventCard'
import EventModal from '../features/events/EventModal'
import MonthCalendar from '../features/events/MonthCalendar'
import { cx } from '../ui/cx'
import PageHeader from './PageHeader'
import scheduleStyles from '../features/schedule/schedule.module.css'
import styles from '../features/events/events.module.css'

const UPCOMING_COUNT = 3

export default function Events() {
  useDocumentTitle('Evenimente')
  const { events, error, reload } = useEvents()

  return (
    <>
      <PageHeader
        kicker="Calendar"
        title="Evenimente"
        lede="Seminarii, stagii și tabere la care participăm. Apasă pe un eveniment pentru detalii."
      />

      {error && (
        <ErrorState message="Nu am putut încărca evenimentele. Încearcă din nou în câteva momente." onRetry={reload} />
      )}
      {!error && !events && <LoadingState />}
      {events && <EventsContent events={events} />}
    </>
  )
}

function EventsContent({ events }) {
  // The chips come from the feed itself, so a new category shows up on its own.
  const categories = useMemo(
    () => [...new Set(events.map((e) => e.category).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'ro')),
    [events],
  )
  const [category, setCategory] = useState(null)
  const { dated, pending } = useMemo(
    () => splitEvents(category ? events.filter((e) => e.category === category) : events),
    [events, category],
  )
  const today = toIso(new Date())
  const upcoming = dated.filter((e) => e.dateEnd >= today)

  const [picked, setPicked] = useState(null)
  const [selected, setSelected] = useState(null)
  const close = useCallback(() => setSelected(null), [])
  // A month browsed under one category may be empty under another.
  const pickCategory = (value) => {
    setCategory(value)
    setPicked(null)
  }

  // Until the visitor moves, open on the month of the next event, so the
  // calendar does not greet them with an empty page.
  const start = upcoming[0] && upcoming[0].dateStart > today ? fromIso(upcoming[0].dateStart) : new Date()
  const month = picked ?? { year: start.getFullYear(), month: start.getMonth() }

  return (
    <>
      <Section tight>
        <Container>
          {categories.length > 0 && (
            <div className={scheduleStyles.filters}>
              <div className={scheduleStyles.filterRow}>
                <span className={scheduleStyles.filterLabel}>Categorie</span>
                {[null, ...categories].map((value) => (
                  <button
                    key={value ?? ''}
                    type="button"
                    className={cx(scheduleStyles.chip, category === value && scheduleStyles.on)}
                    aria-pressed={category === value}
                    onClick={() => pickCategory(value)}
                  >
                    {value ?? 'Toate'}
                  </button>
                ))}
              </div>
            </div>
          )}
          <SectionHeading title="Urmează" />
          {upcoming.length === 0 ? (
            <p className={styles.empty}>Momentan nu avem evenimente anunțate.</p>
          ) : (
            <div className={styles.upcoming}>
              {upcoming.slice(0, UPCOMING_COUNT).map((event) => (
                <EventCard key={event.id} event={event} onOpen={setSelected} />
              ))}
            </div>
          )}
        </Container>
      </Section>

      <Section tight alt>
        <Container>
          <SectionHeading title="Calendar" />
          <MonthCalendar events={dated} month={month} onMonth={setPicked} onOpen={setSelected} />

          {pending.length > 0 && (
            <div className={styles.pending}>
              <h3>Dată în curs de confirmare</h3>
              <ul>
                {pending.map((event) => (
                  <li key={event.id}>
                    <strong>{event.title}</strong>
                    {event.location ? ` · ${event.location}` : ''}
                    {event.description ? ` — ${event.description}` : ''}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </Container>
      </Section>

      <EventModal event={selected} onClose={close} />
    </>
  )
}
