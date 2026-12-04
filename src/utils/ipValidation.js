const IPV4_RE = /^(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}$/

const isIpv6 = (value) => {
  if (!/^[0-9a-f:.]+$/i.test(value) || !value.includes(':')) return false
  if ((value.match(/::/g) || []).length > 1) return false
  const groups = value.split(':')
  return groups.length >= 3 && groups.length <= 8 && groups.every((g) => g === '' || /^[0-9a-f]{1,4}$/i.test(g) || IPV4_RE.test(g))
}

/** Accepts IPv4/IPv6 addresses with an optional CIDR prefix. */
export const isValidIpOrCidr = (value) => {
  const text = String(value || '').trim()
  if (!text) return false
  const [addr, prefix, extra] = text.split('/')
  if (extra !== undefined) return false
  const v4 = IPV4_RE.test(addr)
  const v6 = !v4 && isIpv6(addr)
  if (!v4 && !v6) return false
  if (prefix === undefined) return true
  if (!/^\d{1,3}$/.test(prefix)) return false
  return Number(prefix) <= (v4 ? 32 : 128)
}

/** Splits a newline/comma separated list and returns the entries that are not valid IPs or CIDRs. */
export const invalidIpEntries = (text) =>
  String(text || '')
    .split(/[\r\n,]+/)
    .map((entry) => entry.trim())
    .filter(Boolean)
    .filter((entry) => !isValidIpOrCidr(entry))
