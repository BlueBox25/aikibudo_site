import Modal from '../../ui/Modal'
import { Badge } from '../../ui'
import { formatRange } from './dates'
import styles from './events.module.css'

export default function EventModal({ event, onClose }) {
  if (!event) return null

  const rows = [
    ['Când', event.dateStart ? formatRange(event.dateStart, event.dateEnd) : ''],
    ['Unde', event.location],
    ['Program', event.schedule],
    ['Taxă', event.fee],
  ].filter(([, value]) => value?.trim())

  return (
    <Modal open onClose={onClose} labelledBy="event-title">
      {event.category && <Badge>{event.category}</Badge>}
      <h2 id="event-title" className={styles.modalTitle}>
        {event.title}
      </h2>
      <dl className={styles.facts}>
        {rows.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <p className={styles.description}>
        {event.description?.trim() || 'Detaliile vor fi anunțate în curând.'}
      </p>
    </Modal>
  )
}
