import React from 'react'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Area, AreaChart } from 'recharts'

export function PriceChart({ data }: { data: Array<{date: string, close: number}> }) {
	return (
		<div>
			<h3>Price</h3>
			<div style={{ width: '100%', height: 320 }}>
				<ResponsiveContainer>
					<AreaChart data={data} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
						<defs>
							<linearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
								<stop offset="0%" stopColor="#7c3aed" stopOpacity={0.5} />
								<stop offset="100%" stopColor="#7c3aed" stopOpacity={0.05} />
							</linearGradient>
						</defs>
						<CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
						<XAxis dataKey="date" hide />
						<YAxis domain={["auto", "auto"]} stroke="#94a3b8" />
						<Tooltip contentStyle={{ background: '#0b1220', border: '1px solid #1f2937', color: '#e5e7eb' }} />
						<Area type="monotone" dataKey="close" stroke="#7c3aed" fill="url(#grad)" strokeWidth={2} />
					</AreaChart>
				</ResponsiveContainer>
			</div>
		</div>
	)
}


