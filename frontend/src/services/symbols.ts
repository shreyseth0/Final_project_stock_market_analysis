export type Exchange = 'AUTO' | 'NSE' | 'BSE' | 'US'

// Minimal alias list; expand as needed
const NSE_ALIASES: Record<string, string> = {
	'RELIANCE': 'RELIANCE.NS',
	'TCS': 'TCS.NS',
	'HDFCBANK': 'HDFCBANK.NS',
	'INFY': 'INFY.NS',
	'HINDUNILVR': 'HINDUNILVR.NS',
	'ITC': 'ITC.NS',
	'ICICIBANK': 'ICICIBANK.NS',
	'KOTAKBANK': 'KOTAKBANK.NS',
	'SBIN': 'SBIN.NS',
	'LT': 'LT.NS',
}

const BSE_ALIASES: Record<string, string> = {
	'RELIANCE': '500325.BO',
	'TCS': '532540.BO',
	'HDFCBANK': '500180.BO',
	'INFY': '500209.BO',
	'ITC': '500875.BO',
}

function hasKnownSuffix(sym: string): boolean {
	return /\.(NS|BO)$/i.test(sym)
}

export function normalizeSymbol(input: string, exchange: Exchange): string {
	const raw = (input || '').trim().toUpperCase()
	if (!raw) return ''
	if (hasKnownSuffix(raw)) return raw

	if (exchange === 'AUTO') {
		// Prefer NSE alias if exists, else leave as-is
		return NSE_ALIASES[raw] || raw
	}
	if (exchange === 'NSE') {
		return NSE_ALIASES[raw] || `${raw}.NS`
	}
	if (exchange === 'BSE') {
		return BSE_ALIASES[raw] || `${raw}.BO`
	}
	// US
	return raw
}


