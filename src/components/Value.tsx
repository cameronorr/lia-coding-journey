import type { Shown } from '../lib/request'

const isPair = (item: Shown | [Shown, Shown]): item is [Shown, Shown] => Array.isArray(item)
const label = (key: Shown) => (key.t === 'str' ? key.v.slice(1, -1) : key.v)

/** Draws one Python value the way you'd picture it: a chip, a row of slots, a card, or a stack of cards. */
export function Value({ shown }: { shown: Shown }) {
  const { t, v, items = [], more = 0 } = shown
  const rest = more > 0 && <span className="more">and {more} more</span>

  if (t === 'dict')
    return (
      <span className="card">
        {items.length === 0 && <em>empty</em>}
        {items.filter(isPair).map(([key, value], i) => (
          <span key={i} className="pair">
            <span className="key">{label(key)}</span>
            <Value shown={value} />
          </span>
        ))}
        {rest}
      </span>
    )

  if (t === 'list' || t === 'tuple' || t === 'set') {
    const cards = items.length > 0 && items.every((item) => !isPair(item) && item.t === 'dict')
    return (
      <span className={cards ? 'slots cards' : 'slots'}>
        {items.length === 0 && <em>empty</em>}
        {items.map((item, i) =>
          isPair(item) ? null : (
            <span key={i} className="slot">
              <Value shown={item} />
              {t !== 'set' && <small>{i}</small>}
            </span>
          ),
        )}
        {rest}
      </span>
    )
  }

  return <span className={`chip ${t}`}>{t === 'func' ? 'a move' : v}</span>
}
