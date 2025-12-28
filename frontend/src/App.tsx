import React, { useEffect, useMemo, useState } from 'react'
import { TickerForm } from './components/TickerForm'
import { SignalCard } from './components/SignalCard'
import { PriceChart } from './components/PriceChart'
import { ResultsSummary } from './components/ResultsSummary'
import { api } from './services/api'
import { normalizeSymbol, type Exchange } from './services/symbols'
import { Modal } from './components/Modal'
import { SummaryModal } from './components/SummaryModal'
import { QuoteBadge } from './components/QuoteBadge'

export default function App() {
	const [ticker, setTicker] = useState('AAPL')
	const [exchange, setExchange] = useState<Exchange>('AUTO')
	const [loading, setLoading] = useState(false)
	const [series, setSeries] = useState<Array<{date: string, close: number}>>([])
	const [quote, setQuote] = useState<{ name?: string | null, last?: number | null, change?: number | null, change_percent?: number | null } | null>(null)
	const [dataSource, setDataSource] = useState<'real' | 'synthetic' | null>(null)
	const [prediction, setPrediction] = useState<number | null>(null)
	const [probUp, setProbUp] = useState<number | null>(null)
	const [explanation, setExplanation] = useState<string>('')
	const [features, setFeatures] = useState<Record<string, number> | null>(null)
	const [error, setError] = useState<string>('')
	const [showSummary, setShowSummary] = useState(false)

	async function refreshPrices(sym: string) {
		setError('')
		try {
			const data = await api.getPrices(sym)
			setSeries(data.series)
			setQuote({ name: data.name, last: data.last, change: data.change, change_percent: data.change_percent })
			setDataSource((data.data_source as any) || null)
		} catch (e: any) {
			setError(e?.message || 'Failed to fetch prices')
		}
	}

	useEffect(() => {
		refreshPrices(normalizeSymbol(ticker, exchange) || ticker)
	}, [])

	async function onTrain() {
		setLoading(true)
		setError('')
		try {
			const sym = normalizeSymbol(ticker, exchange)
			await api.train(sym)
		} catch (e: any) {
			setError(e?.response?.data?.detail || e?.message || 'Training failed')
		} finally {
			setLoading(false)
		}
	}

	async function onPredict() {
		setLoading(true)
		setError('')
		setExplanation('')
		try {
			const sym = normalizeSymbol(ticker, exchange)
			const res = await api.predict(sym)
			setPrediction(res.prediction)
			setProbUp(res.probability_up)
			setFeatures(res.features || null)
		} catch (e: any) {
			setError(e?.response?.data?.detail || e?.message || 'Prediction failed')
		} finally {
			setLoading(false)
		}
	}

	async function onExplain() {
		if (probUp == null || prediction == null) return
		setLoading(true)
		setError('')
		try {
			const res = await api.explain(ticker, prediction, probUp)
			setExplanation(res.explanation)
		} catch (e: any) {
			setError(e?.response?.data?.detail || e?.message || 'Explain failed')
		} finally {
			setLoading(false)
		}
	}

	return (
		<div className="container">
			<div className="header">
				<div className="brand">
					<span className="brand-badge"/>
					<h1>AI Stock Signals</h1>
				</div>
				<div className="muted">Live technical signals with AI-ready backend</div>
			</div>

			<div className="panel" style={{ marginBottom: 16 }}>
				<TickerForm
					value={ticker}
					exchange={exchange}
					onExchange={(ex) => { setExchange(ex); const sym = normalizeSymbol(ticker, ex); refreshPrices(sym); }}
					onChange={(v) => { const t = v.toUpperCase(); setTicker(t); const sym = normalizeSymbol(t, exchange); refreshPrices(sym); }}
					onTrain={onTrain}
					onPredict={onPredict}
					loading={loading}
				/>
				{quote && (
					<div style={{ marginTop: 10 }}>
						<QuoteBadge name={quote.name} ticker={normalizeSymbol(ticker, exchange) || ticker} last={quote.last ?? undefined} change={quote.change ?? undefined} changePercent={quote.change_percent ?? undefined} />
					</div>
				)}
				{error && <div className="panel" style={{ background: 'rgba(239,68,68,.1)', borderColor: 'rgba(239,68,68,.35)', marginTop: 10 }}>{error}</div>}
			</div>

			<div className="grid">
				<div className="panel"><PriceChart data={series} /></div>
				<div className="panel"><SignalCard prediction={prediction} probabilityUp={probUp} onExplain={onExplain} explanation={explanation} /></div>
			</div>

			{prediction != null && (
				<div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 16 }}>
					<button className="btn btn-primary" onClick={() => setShowSummary(true)}>View Summary</button>
				</div>
			)}

			<Modal open={!!showSummary && prediction != null && probUp != null} title="Prediction Summary" onClose={() => setShowSummary(false)}>
				{prediction != null && probUp != null && (
					<SummaryModal
						ticker={normalizeSymbol(ticker, exchange) || ticker}
						prediction={prediction}
						probabilityUp={probUp}
						explanation={explanation}
						features={features}
					/>
				)}
			</Modal>

		</div>
	)
}


