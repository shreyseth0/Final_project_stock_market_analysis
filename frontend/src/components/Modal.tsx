import React, { ReactNode, useEffect } from 'react'

export function Modal({ open, title, onClose, children }: {
	open: boolean
	title: string
	onClose: () => void
	children: ReactNode
}) {
	useEffect(() => {
		function onKey(e: KeyboardEvent) { if (e.key === 'Escape') onClose() }
		if (open) window.addEventListener('keydown', onKey)
		return () => window.removeEventListener('keydown', onKey)
	}, [open])

	if (!open) return null
	return (
		<div className="modal-overlay" onClick={onClose}>
			<div className="modal" onClick={(e) => e.stopPropagation()}>
				<div className="modal-header">
					<h3>{title}</h3>
					<button className="modal-close" onClick={onClose}>Close</button>
				</div>
				{children}
			</div>
		</div>
	)
}


