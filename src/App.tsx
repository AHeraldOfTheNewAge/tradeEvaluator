import { useState } from 'react'
import { evaluate, manualRules, type Trade } from './evaluate'

const start: Trade = {
  market: 'GBPUSD', side: 'BUY', type: 'DB', gaps: '1', timeFrame: '1',
  slPoints: '', checked: manualRules.map(() => false),
}

const choices = [
  ['market', 'Piața', ['DE30EUR', 'UK100GBP', 'GBPUSD']],
  ['side', 'Direcția', ['BUY', 'SELL']],
  ['type', 'Tipul', ['DB', 'SLG']],
  ['gaps', 'Gaps', ['1', '2', '3', '4']],
  ['timeFrame', 'Time frame', ['1', '2', '3', '4']],
] as const

export default function App() {
  const [trade, setTrade] = useState(start)
  const valid = Number(trade.slPoints.replace(',', '.')) > 0
  const result = evaluate(trade)

  return (
    <main>
      <h1>Evaluare tranzacție</h1>
      {choices.map(([key, label, options]) => (
        <fieldset key={key}>
          <legend>{label}</legend>
          {options.map((o) => (
            <label key={o} className="chip">
              <input type="radio" name={key} checked={trade[key] === o}
                onChange={() => setTrade({ ...trade, [key]: o })} />
              {o}
            </label>
          ))}
        </fieldset>
      ))}
      <label className="row">
        SL points
        <input inputMode="decimal" value={trade.slPoints}
          onChange={(e) => setTrade({ ...trade, slPoints: e.target.value })} />
      </label>
      <fieldset>
        <legend>Reguli vizuale</legend>
        {manualRules.map((rule, i) => (
          <label key={rule} className="row check">
            <input type="checkbox" checked={trade.checked[i]}
              onChange={() => setTrade({ ...trade, checked: trade.checked.map((c, j) => (j === i ? !c : c)) })} />
            {rule}
          </label>
        ))}
      </fieldset>

      <section aria-live="polite">
        {!valid ? (
          <p>Introdu SL points ca să vezi nota.</p>
        ) : (
          <>
            <p className="grade">{result.grade}/10{result.plus && ' +'}</p>
            <p>Risc: {result.risk === undefined ? 'nesetat încă' : `${result.risk}%`}</p>
            <ul>
              {result.tableRules.map((r) => (
                <li key={r.name}>{r.passed ? '✅' : '❌'} {r.name} ({r.note})</li>
              ))}
            </ul>
          </>
        )}
      </section>
      <button onClick={() => setTrade(start)}>Tranzacție nouă</button>
    </main>
  )
}
