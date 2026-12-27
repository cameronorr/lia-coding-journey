import { Fragment, type ReactNode } from 'react'

/** The small slice of Markdown lessons use: paragraphs, bullets, **bold** and `code`. */
const inline = (text: string): ReactNode[] =>
  text.split(/(`[^`]+`|\*\*[^*]+\*\*)/).map((part, i) =>
    part.startsWith('`') ? (
      <code key={i}>{part.slice(1, -1)}</code>
    ) : part.startsWith('**') ? (
      <strong key={i}>{part.slice(2, -2)}</strong>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  )

export const Inline = ({ text }: { text: string }) => <>{inline(text)}</>

export function Prose({ text }: { text: string }) {
  return (
    <div className="prose">
      {text.split('\n\n').map((block, i) => {
        const lines = block.split('\n')
        const bullets = lines.filter((line) => line.startsWith('- '))
        const rest = lines.filter((line) => !line.startsWith('- '))
        return (
          <Fragment key={i}>
            {rest.length > 0 && (
              <p>
                {rest.map((line, j) => (
                  <Fragment key={j}>
                    {j > 0 && <br />}
                    {inline(line)}
                  </Fragment>
                ))}
              </p>
            )}
            {bullets.length > 0 && (
              <ul>
                {bullets.map((line, j) => (
                  <li key={j}>{inline(line.slice(2))}</li>
                ))}
              </ul>
            )}
          </Fragment>
        )
      })}
    </div>
  )
}
