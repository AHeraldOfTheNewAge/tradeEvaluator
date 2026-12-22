import { stats } from './data/stats'

export type Market = keyof typeof stats
export type Side = 'BUY' | 'SELL'
export type TradeType = 'DB' | 'SLG'

export const manualRules = [
  'Bias direction',
  'Clean LIQ peak',
  'Good reaction from LIQ',
  'Good MSS',
  'Good displacement (long gaps, big move)',
  'Double LIQ',
]

// Fill in when your brother answers, e.g. { 8: 0.5, 9: 1, 10: 1.5 } (percent of account)
const riskByGrade: Record<number, number> = {}

export interface Trade {
  market: Market
  side: Side
  type: TradeType
  gaps: string
  timeFrame: string
  slPoints: string
  checked: boolean[]
}

interface Stat { point: number; record: string }

export function evaluate(t: Trade) {
  const s = stats[t.market][t.side][t.type]
  const gap = (s.gaps as Record<string, Stat>)[t.gaps] // 4 gaps is not in the table, so it fails
  const tf = (s.timeFrame as Record<string, Stat>)[t.timeFrame]
  const sl = Number(t.slPoints.replace(',', '.'))
  const min = s.sl.mean - s.sl.sd
  const max = s.sl.mean + s.sl.sd

  const tableRules = [
    { name: `Stats type ${t.type}`, passed: s.type.point === 1, note: `${s.type.record} wins` },
    { name: `Gaps: ${t.gaps}`, passed: gap?.point === 1, note: gap ? `${gap.record} wins` : 'not allowed' },
    { name: `Time frame ${t.timeFrame}`, passed: tf?.point === 1, note: `${tf?.record} wins` },
    { name: 'Average SL points', passed: sl >= min && sl <= max, note: `normal: ${min.toFixed(1)} to ${max.toFixed(1)}` },
  ]

  const grade = t.checked.filter(Boolean).length + tableRules.filter((r) => r.passed).length
  
  return { grade, tableRules, plus: s.type.point === 1, risk: riskByGrade[grade] }
}
