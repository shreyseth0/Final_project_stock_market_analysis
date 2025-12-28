import React from 'react'
import { ResultsSummary } from './ResultsSummary'

export function SummaryModal({ ticker, prediction, probabilityUp, explanation, features }: {
	ticker: string
	prediction: number
	probabilityUp: number
	explanation: string | null
	features?: Record<string, number> | null
}) {
    function renderExplanation(ex: string) {
        const lines = ex.split(/\r?\n/).map(l => l.trim()).filter(Boolean)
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
	const bullets: Array<string> = []
	const f = features || {}
	if (typeof f['return_5d'] === 'number') bullets.push(`1-week return: ${(f['return_5d'] * 100).toFixed(2)}%`)
	if (typeof f['return_20d'] === 'number') bullets.push(`1-month return: ${(f['return_20d'] * 100).toFixed(2)}%`)
	if (typeof f['ma_5'] === 'number' && typeof f['ma_20'] === 'number') bullets.push(`MA(5) vs MA(20): ${((f['ma_5'] - f['ma_20']) * 100).toFixed(2)}% spread`)
	if (typeof f['volatility_20'] === 'number') bullets.push(`20-day volatility: ${(f['volatility_20'] * 100).toFixed(2)}%`)

	return (
		<div>
			<ResultsSummary ticker={ticker} prediction={prediction} probabilityUp={probabilityUp} explanation={explanation} features={features} />
            <div className="panel" style={{ marginTop: 12 }}>
				<h3>Reasoning:</h3>
                {explanation && <div className="explain-box" style={{ marginTop: 8 }}>{renderExplanation(explanation)}</div>}
				<ul style={{ marginTop: 10, paddingLeft: 18 }}>
					{bullets.map((b, i) => <li key={i} className="muted">{b}</li>)}
				</ul>
				<div className="muted" style={{ marginTop: 8 }}>
					Note: Signals are probabilistic and not financial advice.
				</div>
			</div>
		</div>
	)
}


