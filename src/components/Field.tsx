import type { Moment } from '../lib/request'
import { Value } from './Value'

/** Everything the program knows at one moment, with whatever just changed picked out. */
export function Field({ moment, before }: { moment: Moment; before?: Moment }) {
  const old = new Map(
    before?.frames.flatMap((frame, depth) => frame.vars.map(([name, value]) => [`${depth}/${frame.name}/${name}`, JSON.stringify(value)])),
  )
  const frames = moment.frames.map((frame, depth) => ({
    ...frame,
    depth,
    vars: frame.vars.filter(([, value]) => value.t !== 'func'),
  }))
  return (
    <div className="frames">
      {frames.map((frame) => (
        <section key={frame.depth} className={frame.depth === frames.length - 1 ? 'frame active' : 'frame'}>
          {frames.length > 1 && <h4>{frame.name ? `Inside ${frame.name}` : 'Main program'}</h4>}
          {frame.vars.length === 0 ? (
            <p className="none">{frame.name ? 'Nothing in here yet' : 'No names yet'}</p>
          ) : (
            <dl>
              {frame.vars.map(([name, value]) => {
                const changed = before !== undefined && old.get(`${frame.depth}/${frame.name}/${name}`) !== JSON.stringify(value)
                return (
                  <div key={name} className={changed ? 'changed' : ''}>
                    <dt>{name}</dt>
                    <dd>
                      <Value shown={value} />
                    </dd>
                  </div>
                )
              })}
            </dl>
          )}
        </section>
      ))}
      {moment.event === 'return' && moment.value && moment.value.t !== 'none' && (
        <p className="handing">
          Handing back <Value shown={moment.value} />
        </p>
      )}
    </div>
  )
}
