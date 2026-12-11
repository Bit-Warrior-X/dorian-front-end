// v-table-labels: copies each column header's text onto the body cells as
// data-label, so phone CSS can stack a table into labelled cards
// (td::before { content: attr(data-label) }). Cells that span columns or
// already carry a data-label are left alone.
const applyLabels = (table) => {
  const headers = [...table.querySelectorAll('thead th')].map((th) => th.textContent.trim())
  if (!headers.length) return
  for (const row of table.querySelectorAll('tbody tr')) {
    let col = 0
    for (const cell of row.children) {
      const span = Number(cell.getAttribute('colspan') || 1)
      if (span === 1 && !cell.hasAttribute('data-label')) {
        cell.setAttribute('data-label', headers[col] || '')
      }
      col += span
    }
  }
}

export const tableLabels = {
  mounted: applyLabels,
  updated: applyLabels,
}
