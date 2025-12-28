import React from 'react'
import type { Exchange } from '../services/symbols'

export function TickerForm({ value, exchange, onExchange, onChange, onTrain, onPredict, loading }: {
	value: string
	exchange: Exchange
	onExchange: (e: Exchange) => void
	onChange: (v: string) => void
	onTrain: () => void
	onPredict: () => void
	loading: boolean
}) {
	return (
		<div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
			<input
				className="input"
				value={value}
				onChange={(e) => onChange(e.target.value)}
				placeholder="Ticker (e.g., TCS, RELIANCE)"
				style={{ flex: '0 0 220px' }}
			/>
			<select className="input" value={exchange} onChange={(e) => onExchange(e.target.value as Exchange)} style={{ flex: '0 0 160px' }}>
				<option value="AUTO">Auto</option>
				<option value="NSE">NSE (.NS)</option>
				<option value="BSE">BSE (.BO)</option>
				<option value="US">US</option>
			</select>
			<button className="btn btn-secondary" onClick={onTrain} disabled={loading}>Train</button>
			<button className="btn btn-success" onClick={onPredict} disabled={loading}>Predict</button>
		</div>
	)
}


