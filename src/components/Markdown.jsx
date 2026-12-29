// small renderer for the guide files: ## headings, lists, tables, paragraphs, **bold** and *italic*
const inline = (text) => text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/).map((p, i) => {
  if (p.startsWith('**')) return <b key={i}>{inline(p.slice(2, -2))}</b>
  if (p.length > 1 && p.startsWith('*')) return <i key={i}>{p.slice(1, -1)}</i>
  return p
})

const cells = (line) => line.replace(/^\||\|$/g, '').split('|').map((c) => c.trim())
const kindOf = (line) =>
  line.startsWith('## ') ? 'h' : line.startsWith('|') ? 'table' : line.startsWith('- ') ? 'ul'
    : /^\d+\. /.test(line) ? 'ol' : line.trim() ? 'p' : ''

export default function Markdown({ text }) {
  const blocks = []
  let last = ''
  text.split(/\r?\n/).forEach((line) => {
    const kind = kindOf(line)
    if (kind && kind === last && kind !== 'h') blocks[blocks.length - 1].lines.push(line)
    else if (kind) blocks.push({ kind, lines: [line] })
    last = kind
  })
  return blocks.map(({ kind, lines }, i) => {
    if (kind === 'h') return <h3 key={i}>{inline(lines[0].slice(3))}</h3>
    if (kind === 'p') return <p key={i}>{inline(lines.join(' '))}</p>
    if (kind === 'table') {
      const [head, , ...rows] = lines
      return (
        <div className="tablebox" key={i}>
          <table>
            <thead><tr>{cells(head).map((c, j) => <th key={j}>{inline(c)}</th>)}</tr></thead>
            <tbody>{rows.map((r, k) => <tr key={k}>{cells(r).map((c, j) => <td key={j}>{inline(c)}</td>)}</tr>)}</tbody>
          </table>
        </div>
      )
    }
    const List = kind
    return <List key={i}>{lines.map((l, j) => <li key={j}>{inline(l.replace(/^(- |\d+\. )/, ''))}</li>)}</List>
  })
}
