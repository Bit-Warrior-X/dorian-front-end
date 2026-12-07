/** Only same-app paths; rejects absolute and protocol-relative URLs. */
export const safeRedirect = (value) => {
  const path = String(value || '')
  return path.startsWith('/') && !path.startsWith('//') && !path.startsWith('/\\') ? path : ''
}
