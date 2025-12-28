import axios from 'axios'

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

export const api = {
	async train(ticker: string) {
		const res = await axios.post(`${BASE_URL}/train`, { ticker })
		return res.data
	},
	async predict(ticker: string) {
		const res = await axios.post(`${BASE_URL}/predict`, { ticker })
		return res.data as { prediction: number, probability_up: number, features: Record<string, number> }
	},
	async getPrices(ticker: string) {
		const res = await axios.get(`${BASE_URL}/prices`, { params: { ticker } })
		return res.data as { ticker: string, name?: string | null, last?: number | null, prev_close?: number | null, change?: number | null, change_percent?: number | null, data_source?: 'real' | 'synthetic' | null, series: Array<{date: string, close: number}> }
	},
	async explain(ticker: string, prediction: number, probability_up: number) {
		const res = await axios.post(`${BASE_URL}/explain`, { ticker, prediction, probability_up })
		return res.data as { explanation: string }
	},
}


