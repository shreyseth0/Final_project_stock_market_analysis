import React from 'react'

export function QuoteBadge({ name, ticker, last, change, changePercent }: {
	name?: string | null
	ticker: string
	last?: number | null
	change?: number | null
	changePercent?: number | null
}) {
	const hasQuote = typeof last === 'number' && typeof change === 'number' && typeof changePercent === 'number'
	const up = (change || 0) >= 0
	const color = up ? 'var(--success)' : 'var(--danger)'
	return (
		<div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
			<div className="muted" style={{ fontWeight: 700 }}>{name || ticker}</div>
			{hasQuote && (
				<div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
					<div style={{ fontWeight: 800 }}>{last?.toFixed(2)}</div>
					<div className="tag" style={{ color, borderColor: color, background: 'transparent' }}>
						{up ? '+' : ''}{(change || 0).toFixed(2)} ({(changePercent || 0).toFixed(2)}%)
					</div>
				</div>
			)}
		</div>
	)
}


