import { Badge } from '../../ui'
import { MONTHS, formatRange, fromIso } from './dates'
import styles from './events.module.css'

export default function EventCard({ event, onOpen }) {
  const start = fromIso(event.dateStart)

  return (
    <button type="button" className={styles.card} onClick={() => onOpen(event)}>
      <span className={styles.cardDate} aria-hidden="true">
        <span className={styles.cardDay}>{start.getDate()}</span>
        <span className={styles.cardMonth}>{MONTHS[start.getMonth()].slice(0, 3)}</span>
      </span>
      <span className={styles.cardBody}>
        {event.category && <Badge>{event.category}</Badge>}
        <span className={styles.cardTitle}>{event.title}</span>
        <span className={styles.cardMeta}>{formatRange(event.dateStart, event.dateEnd)}</span>
        {event.location && <span className={styles.cardMeta}>{event.location}</span>}
      </span>
    </button>
  )
}
