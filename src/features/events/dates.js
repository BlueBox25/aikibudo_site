/**
 * Event dates arrive as plain `YYYY-MM-DD` strings. They are compared as strings
 * and turned into Dates only through the local-time constructor: `new
 * Date('2027-01-29')` would mean UTC midnight and can land on the wrong day.
 */
const pad = (n) => String(n).padStart(2, '0')

export const toIso = (date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`

export function fromIso(iso) {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export const addDays = (date, n) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate() + n)

export const MONTHS = [
  'ianuarie', 'februarie', 'martie', 'aprilie', 'mai', 'iunie',
  'iulie', 'august', 'septembrie', 'octombrie', 'noiembrie', 'decembrie',
]

export const WEEKDAYS = ['Lu', 'Ma', 'Mi', 'Jo', 'Vi', 'Sâ', 'Du']

export function formatRange(start, end) {
  const a = fromIso(start)
  const b = fromIso(end)
  const tail = (d) => `${MONTHS[d.getMonth()]} ${d.getFullYear()}`
  if (start === end) return `${a.getDate()} ${tail(a)}`
  if (a.getFullYear() !== b.getFullYear()) return `${a.getDate()} ${tail(a)} – ${b.getDate()} ${tail(b)}`
  if (a.getMonth() !== b.getMonth()) return `${a.getDate()} ${MONTHS[a.getMonth()]} – ${b.getDate()} ${tail(b)}`
  return `${a.getDate()}–${b.getDate()} ${tail(a)}`
}

/** Splits the feed into dated events (sorted) and ones still waiting for a date. */
export function splitEvents(list) {
  const valid = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s ?? '')
  const dated = []
  const pending = []
  for (const event of list) {
    if (event.disabled || !valid(event.dateStart)) pending.push(event)
    else {
      const end = valid(event.dateEnd) && event.dateEnd >= event.dateStart ? event.dateEnd : event.dateStart
      dated.push({ ...event, dateEnd: end })
    }
  }
  dated.sort((a, b) => a.dateStart.localeCompare(b.dateStart) || a.dateEnd.localeCompare(b.dateEnd))
  return { dated, pending }
}

/**
 * The weeks of a month, Monday first, each with the events crossing it placed as
 * bars: `col` is the first weekday (1–7), `span` the number of days, `lane` the
 * row, so overlapping events stack instead of covering each other.
 */
export function monthWeeks(year, month, events) {
  const first = new Date(year, month, 1)
  const last = new Date(year, month + 1, 0)
  const weeks = []

  for (let monday = addDays(first, -((first.getDay() + 6) % 7)); monday <= last; monday = addDays(monday, 7)) {
    const days = Array.from({ length: 7 }, (_, i) => addDays(monday, i))
    const from = toIso(days[0])
    const to = toIso(days[6])
    const isoDays = days.map(toIso)
    const laneEnds = []

    const bars = events
      .filter((e) => e.dateStart <= to && e.dateEnd >= from)
      .map((event) => {
        const col = event.dateStart < from ? 1 : isoDays.indexOf(event.dateStart) + 1
        const endCol = event.dateEnd > to ? 7 : isoDays.indexOf(event.dateEnd) + 1
        let lane = laneEnds.findIndex((end) => end < col)
        if (lane === -1) lane = laneEnds.length
        laneEnds[lane] = endCol
        return {
          event, col, span: endCol - col + 1, lane,
          continuesBefore: event.dateStart < from,
          continuesAfter: event.dateEnd > to,
        }
      })

    weeks.push({ key: from, days, bars, lanes: laneEnds.length })
  }
  return weeks
}
