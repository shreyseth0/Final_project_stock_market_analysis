import React from 'react'

function renderExplanation(explanation: string) {
	const lines = explanation.split(/\r?\n/).map(l => l.trim()).filter(Boolean)
	const items: JSX.Element[] = []
	let buffer: string[] = []
	const flushParagraph = () => {
		if (buffer.length) {
			items.push(<p key={`p-${items.length}`}>{buffer.join(' ')}</p>)
			buffer = []
		}
	}
	let list: string[] = []
	const flushList = () => {
		if (list.length) {
			items.push(
				<ul key={`ul-${items.length}`}>
					{list.map((it, i) => <li key={i}>{it}</li>)}
				</ul>
			)
			list = []
		}
	}
	for (const ln of lines) {
		if (/^[-*•]/.test(ln)) { list.push(ln.replace(/^[-*•]\s*/, '')); continue }
		if (ln === '') { flushParagraph(); flushList(); continue }
		buffer.push(ln)
	}
	flushParagraph(); flushList()
	return <div className="explain-rich">{items}</div>
}

export function SignalCard({ prediction, probabilityUp, onExplain, explanation }: {
	prediction: number | null
	probabilityUp: number | null
	onExplain: () => void
	explanation: string
}) {
	return (
		<div>
			<h3>Signal</h3>
			{prediction == null ? (
				<div className="muted">Run prediction to view signal.</div>
			) : (
				<div>
					<div className={prediction === 1 ? 'tag tag-bull' : 'tag tag-bear'}>
						<span style={{ width: 8, height: 8, borderRadius: 999, background: prediction === 1 ? 'var(--success)' : 'var(--danger)' }} />
						{prediction === 1 ? 'Bullish' : 'Bearish'}
					</div>
					<div style={{ marginTop: 10 }} className="muted">Probability of rise</div>
					<div className="progress" style={{ marginTop: 6 }}>
						<span style={{ width: `${Math.round((probabilityUp || 0) * 100)}%` }} />
					</div>
					<div style={{ marginTop: 6, fontWeight: 700 }}>{(probabilityUp ?? 0).toFixed(3)}</div>
					<button className="btn btn-primary" onClick={onExplain} style={{ marginTop: 12 }}>Explain</button>
					{explanation && (
						<div className="explain-box">{renderExplanation(explanation)}</div>
					)}
				</div>
			)}
		</div>
	)
}


