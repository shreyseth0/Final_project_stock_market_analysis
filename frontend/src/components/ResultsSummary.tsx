import React from 'react'

function briefFromExplanation(explanation: string | null | undefined): string | null {
	if (!explanation) return null
	const s = explanation.trim()
	const idx = s.indexOf('.')
	if (idx > 0) return s.slice(0, idx + 1)
	return s
}

function buildReason(prediction: number, probabilityUp: number, features?: Record<string, number> | null, explanation?: string | null): string {
	const first = briefFromExplanation(explanation || '')
	const f = features || {}
	const week = f['return_5d'] ?? 0
	const month = f['return_20d'] ?? 0
	const ma5 = f['ma_5'] ?? 0
	const ma20 = f['ma_20'] ?? 0
	const spread = ma5 - ma20
	const vol = f['volatility_20'] ?? 0

	const parts: string[] = []
	if (prediction === 1) {
		if (week > 0) parts.push('weekly momentum positive')
		if (spread > 0) parts.push('price above moving averages')
		if (month > 0.03) parts.push('1‑month trend strong')
	} else {
		if (week < 0) parts.push('weekly momentum negative')
		if (spread < 0) parts.push('price below moving averages')
		if (month < -0.03) parts.push('1‑month trend weak')
	}
	if (vol >= 0.035) parts.push('volatility elevated')
	if (vol > 0 && vol < 0.015) parts.push('volatility low')

	const drivers = parts.length ? parts.join(' + ') : 'mixed technicals'
	return first ? `${first} Key drivers: ${drivers}.` : `Key drivers: ${drivers}.`
}

export function ResultsSummary({ ticker, prediction, probabilityUp, explanation, features }: {
	ticker: string
	prediction: number | null
	probabilityUp: number | null
	explanation: string | null
	features?: Record<string, number> | null
}) {
	if (prediction == null || probabilityUp == null) return null
	const isBuy = prediction === 1
	const confidence = Math.round((isBuy ? probabilityUp : 1 - probabilityUp) * 100)
	const reason = buildReason(prediction, probabilityUp, features, explanation)
	return (
		<div>
			<h3>Summary</h3>
			<div className="table-wrap" style={{ marginTop: 8 }}>
				<table className="table">
					<thead>
						<tr>
							<th>Stock</th>
							<th>Suggestion</th>
							<th>Confidence</th>
						</tr>
					</thead>
					<tbody>
						<tr>
							<td>{ticker}</td>
							<td><span className={isBuy ? 'tag tag-bull' : 'tag tag-bear'}>{isBuy ? 'BUY' : 'SELL'}</span></td>
							<td>{confidence}%</td>
						</tr>
					</tbody>
				</table>
			</div>
		</div>
	)
}


