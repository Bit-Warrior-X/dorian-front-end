/** Shared Add-Rule dialog help for WAF panels (InfoHint + short field blurbs). */

const join = (...parts) => parts.join('\n')

export const WAF_URL_HELP = join(
  'URL — path this rule matches',
  '',
  'What it is',
  '• Request path (or regex) this rule applies to.',
  '',
  'How it works',
  '• Matched against the request URI path.',
  '• Plain paths like /api/health match that exact path pattern.',
  '• /* matches all URL paths for this rule.',
  '• Regular expressions are supported for flexible matching.',
  '',
  'When to use',
  '• Scope a rule to one endpoint, a folder, or a pattern of paths.',
  '• Use /* when the rule should apply site-wide.',
  '',
  'When not to use',
  '• Do not leave it empty — every rule needs a URL target.'
)

export const WAF_URL_BLURB =
  'Path or regex matched against the request URI. Example: /api/v1/health, ^/admin/.*, or /* for all URLs.'

export const WAF_METHOD_HELP = join(
  'Method — HTTP verbs this rule covers',
  '',
  'What it is',
  '• Which request methods must match for the rule to apply.',
  '',
  'How it works',
  '• Select one or more of GET, POST, PUT, DELETE, HEAD, PATCH, OPTIONS.',
  '• A request only hits this rule when both URL and method match.',
  '',
  'When to use',
  '• Limit a rule to write methods (POST/PUT) or read methods (GET/HEAD).',
  '',
  'When not to use',
  '• Avoid selecting every method unless the rule truly applies to all of them.'
)

export const WAF_METHOD_BLURB =
  'Rule applies only when the request method is one of the selected verbs.'

export const WAF_BEHAVIOR_HELP = join(
  'Behavior — what happens when the rule matches',
  '',
  'What it is',
  '• The enforcement action taken for a matching request.',
  '',
  'How it works',
  '• Deny — refuse the request with a normal WAF response.',
  '• Drop — silently discard (no useful response to the client).',
  '• Drop + Block — drop and temporarily block the source IP.',
  '',
  'When to use',
  '• Deny for visible refusals; Drop for scanners; Drop + Block for repeat abusers.',
  '',
  'When not to use',
  '• Prefer Deny first while tuning — Drop + Block is the strongest option.'
)

export const WAF_BEHAVIOR_BLURB =
  'Deny returns a refusal. Drop silently discards. Drop + Block also bans the IP for a while.'

export const WAF_DESCRIPTION_HELP = join(
  'Description — note for operators',
  '',
  'What it is',
  '• Free-text label stored with the rule for humans.',
  '',
  'How it works',
  '• Shown in the rules table so teammates know why the rule exists.',
  '• Does not change matching or enforcement.',
  '',
  'When to use',
  '• Ticket IDs, owner, or a short reason (“office VPN”, “health check”).',
  '',
  'When not to use',
  '• Do not put match criteria here — use the dedicated fields instead.'
)

export const WAF_DESCRIPTION_BLURB =
  'Optional operator note shown in the rules list. Does not affect matching.'

export const WAF_ENABLED_HELP = join(
  'Yes / No — enable this rule',
  '',
  'What it is',
  '• Whether the rule is active on the edge.',
  '',
  'How it works',
  '• Yes — rule is enforced.',
  '• No — rule is saved but ignored until turned on.',
  '',
  'When to use',
  '• Stage a rule as No, then flip to Yes after review.',
  '',
  'When not to use',
  '• Leave Yes only when you intend the rule to take effect immediately.'
)

export const WAF_ENABLED_BLURB =
  'Yes enforces the rule now. No keeps it saved but inactive.'

export const WAF_WHITELIST_IPS_HELP = join(
  'White IP Lists — trusted sources for this rule',
  '',
  'What it is',
  '• IPs or CIDR ranges allowed to bypass other WAF checks on the URL below.',
  '',
  'How it works',
  '• One IPv4, IPv6, or CIDR per line (e.g. 203.0.113.7 or 203.0.113.0/24).',
  '• 0.0.0.0/0 allows every IP on this URL (use carefully).',
  '• Whitelist matches take precedence over blacklist and most other WAF rules.',
  '',
  'When to use',
  '• Office / VPN ranges, monitoring probes, partner integrations.',
  '',
  'When not to use',
  '• Do not whitelist the public internet unless the endpoint is intentionally open.'
)

export const WAF_WHITELIST_IPS_BLURB =
  'One IPv4/IPv6 or CIDR per line. Use 0.0.0.0/0 only if every source should pass on this URL. Whitelist wins over other WAF rules.'

export const WAF_BLACKLIST_IPS_HELP = join(
  'Black IP Lists — sources to refuse',
  '',
  'What it is',
  '• IPs or CIDR ranges blocked when they hit the URL below.',
  '',
  'How it works',
  '• One IPv4, IPv6, or CIDR per line.',
  '• Combined with Method and Behavior to refuse matching traffic.',
  '• A matching whitelist entry for the same URL still takes precedence.',
  '',
  'When to use',
  '• Known bad hosts, abusive ranges, scanner nets.',
  '',
  'When not to use',
  '• Prefer GEO or reputation rules for broad regions; keep this list specific.'
)

export const WAF_BLACKLIST_IPS_BLURB =
  'One IPv4/IPv6 or CIDR per line. Matching requests are refused with the Behavior you choose.'

export const WAF_GEO_LIST_TYPE_HELP = join(
  'Black / White — how countries are treated',
  '',
  'What it is',
  '• Whether selected countries are denied (Black) or allowed (White).',
  '',
  'How it works',
  '• Black — traffic from selected countries is refused.',
  '• White — only selected countries are allowed; others are refused.',
  '',
  'When to use',
  '• Black for a few high-risk regions; White when you serve a known set of countries only.',
  '',
  'When not to use',
  '• White with a tiny country set can lock out legitimate users — double-check coverage.'
)

export const WAF_GEO_LIST_TYPE_BLURB =
  'Black refuses selected countries. White allows only the selected countries.'

export const WAF_GEO_COUNTRY_HELP = join(
  'Country — regions this rule covers',
  '',
  'What it is',
  '• Country codes included in the Black or White list above.',
  '',
  'How it works',
  '• Pick countries (or toggle a whole continent) from the list.',
  '• Matching uses the edge geo lookup for the client IP.',
  '',
  'When to use',
  '• Block or allow by market, compliance region, or known attack geography.',
  '',
  'When not to use',
  '• GEO is coarse — VPN users appear as the exit country’s location.'
)

export const WAF_GEO_COUNTRY_BLURB =
  'Select one or more countries. GEO uses the client IP’s looked-up country.'

export const WAF_ANTI_CC_THRESHOLD_HELP = join(
  'Threshold — request count that trips Anti-CC',
  '',
  'What it is',
  '• Maximum requests from one source inside the Window before action.',
  '',
  'How it works',
  '• Counted per client against the URL and methods you set.',
  '• When the count exceeds Threshold within Window, Action + Behavior run.',
  '',
  'When to use',
  '• Protect login, checkout, or search from request floods.',
  '',
  'When not to use',
  '• Set too low and legitimate bursts (page with many assets) get challenged.'
)

export const WAF_ANTI_CC_THRESHOLD_BLURB =
  'Max requests from one source inside the Window before Anti-CC fires.'

export const WAF_ANTI_CC_WINDOW_HELP = join(
  'Window — time span for the Threshold count',
  '',
  'What it is',
  '• Rolling period used with Threshold to detect floods.',
  '',
  'How it works',
  '• Shorter windows catch sharp bursts; longer windows catch sustained abuse.',
  '',
  'When to use',
  '• Pair a modest Threshold with a short Window for CC-style spikes.',
  '',
  'When not to use',
  '• Extremely short windows can miss slow scrape; very long ones delay reaction.'
)

export const WAF_ANTI_CC_WINDOW_BLURB =
  'Time span that Threshold is measured over. Shorter = burst-sensitive.'

export const WAF_ANTI_CC_ACTION_HELP = join(
  'Action — challenge style when Threshold is hit',
  '',
  'What it is',
  '• How the edge challenges or answers the client before Behavior.',
  '',
  'How it works',
  '• 5-Second Shield — short interstitial delay / JS check.',
  '• Challenge — stronger interactive / bot challenge.',
  '• Return Code — respond with a status without a challenge page.',
  '',
  'When to use',
  '• Shield/Challenge for browsers; Return Code for APIs that cannot solve challenges.',
  '',
  'When not to use',
  '• Avoid Challenge on pure API paths that have no human UI.'
)

export const WAF_ANTI_CC_ACTION_BLURB =
  '5-Second Shield or Challenge for browsers; Return Code for API-only paths.'

export const WAF_UA_AGENT_HELP = join(
  'User Agent — string to match on the request',
  '',
  'What it is',
  '• Text compared to the HTTP User-Agent header.',
  '',
  'How it works',
  '• Combined with Match (Equals / Contains / Regex) and URL.',
  '• Typical bot tools send distinctive UAs (curl, python-requests, scrapers).',
  '',
  'When to use',
  '• Block known bad tools or require a specific client UA on private paths.',
  '',
  'When not to use',
  '• UAs are trivial to spoof — use with IP / rate rules, not alone for security.'
)

export const WAF_UA_AGENT_BLURB =
  'Compared to the User-Agent header using the Match mode below.'

export const WAF_UA_MATCH_HELP = join(
  'Match — how the User Agent string is compared',
  '',
  'What it is',
  '• Comparison mode between your value and the request UA.',
  '',
  'How it works',
  '• Equals — exact match.',
  '• Contains — substring match (good for tool families).',
  '• Regex — full regular expression.',
  '',
  'When to use',
  '• Contains for “curl”; Regex for complex patterns; Equals for a pinned client.',
  '',
  'When not to use',
  '• Over-broad Contains/Regex can hit real browsers — test carefully.'
)

export const WAF_UA_MATCH_BLURB =
  'Equals = exact. Contains = substring. Regex = regular expression.'

export const WAF_IPREP_RANGE_HELP = join(
  'IP / CIDR — address range for this reputation entry',
  '',
  'What it is',
  '• Single IP or CIDR tagged with a risk category and score.',
  '',
  'How it works',
  '• Matching clients are handled with the Behavior you choose.',
  '',
  'When to use',
  '• Mark known hostile ranges from threat intel or prior incidents.',
  '',
  'When not to use',
  '• Prefer Blacklist for simple permanent denies without a score.'
)

export const WAF_IPREP_RANGE_BLURB =
  'One IPv4/IPv6 address or CIDR, e.g. 203.0.113.0/24.'

export const WAF_IPREP_SCORE_HELP = join(
  'Risk Score — severity of this range (0–100)',
  '',
  'What it is',
  '• Numeric risk label stored with the reputation entry.',
  '',
  'How it works',
  '• Higher means more dangerous. Used for reporting and policy context.',
  '',
  'When to use',
  '• Reflect confidence from your intel source.',
  '',
  'When not to use',
  '• Do not leave at 0 if you intend a hard block — pair with Behavior Deny/Drop.'
)

export const WAF_IPREP_SCORE_BLURB =
  '0–100 severity for this range. Higher = riskier.'

export const WAF_IPREP_CATEGORY_HELP = join(
  'Category — type of threat for this range',
  '',
  'What it is',
  '• Classification label (Botnet, Malware, Phishing, Brute Force, Proxy/VPN).',
  '',
  'How it works',
  '• Shown in the table and helps operators understand why the IP is listed.',
  '',
  'When to use',
  '• Match the intel feed’s category when possible.',
  '',
  'When not to use',
  '• Category alone does not enforce — Behavior does.'
)

export const WAF_IPREP_CATEGORY_BLURB =
  'Threat type label for operators and reporting. Enforcement still uses Behavior.'

export const WAF_INTERVAL_TIME_HELP = join(
  'Time (seconds) — window length for the count',
  '',
  'What it is',
  '• Seconds over which Request Count is measured.',
  '',
  'How it works',
  '• If a client exceeds Request Count inside this many seconds, Behavior runs.',
  '',
  'When to use',
  '• Cap how fast a client may hit a sensitive URL.',
  '',
  'When not to use',
  '• Extremely small windows can false-positive on parallel legitimate calls.'
)

export const WAF_INTERVAL_TIME_BLURB =
  'Rolling window in seconds used with Request Count.'

export const WAF_INTERVAL_COUNT_HELP = join(
  'Request Count — max requests inside Time',
  '',
  'What it is',
  '• Allowed requests from one source within the Time window.',
  '',
  'How it works',
  '• Counter resets on the rolling window; excess triggers Behavior.',
  '',
  'When to use',
  '• Login, password reset, expensive search endpoints.',
  '',
  'When not to use',
  '• Set unrealistically low counts on pages that fire many XHRs.'
)

export const WAF_INTERVAL_COUNT_BLURB =
  'Max requests from one source inside the Time window.'

export const WAF_SECOND_COUNT_HELP = join(
  'Request Count — allowed requests per second',
  '',
  'What it is',
  '• Steady-state requests-per-second cap for one source on this URL.',
  '',
  'How it works',
  '• Sustained rate above this limit triggers Behavior (Burst allows short spikes).',
  '',
  'When to use',
  '• Smooth abusive scrapers without punishing brief legitimate bursts.',
  '',
  'When not to use',
  '• Pair with Burst; a count of 1 with burst 0 is very strict.'
)

export const WAF_SECOND_COUNT_BLURB =
  'Sustained requests-per-second allowance per source on this URL.'

export const WAF_SECOND_BURST_HELP = join(
  'Burst — short spike allowance above Request Count',
  '',
  'What it is',
  '• Extra requests permitted in a short burst beyond the per-second rate.',
  '',
  'How it works',
  '• Absorbs momentary spikes (page load, retries) without immediate block.',
  '',
  'When to use',
  '• Give browsers headroom while still capping sustained scrape rates.',
  '',
  'When not to use',
  '• Burst 0 means no spike tolerance — expect more false positives.'
)

export const WAF_SECOND_BURST_BLURB =
  'Extra short-term requests allowed above the per-second rate.'

export const WAF_RESPONSE_CODE_HELP = join(
  'Response Code — origin status that counts toward the limit',
  '',
  'What it is',
  '• Which upstream response statuses are tallied for this rule.',
  '',
  'How it works',
  '• Exact codes (404) or expressions like “not 200”.',
  '• When enough matching responses occur inside Time, Behavior runs.',
  '',
  'When to use',
  '• Stop credential stuffing (many 401/403) or path scanning (many 404).',
  '',
  'When not to use',
  '• Counting “not 200” on flaky APIs can ban legitimate clients during outages.'
)

export const WAF_RESPONSE_CODE_BLURB =
  'Exact code (e.g. 404) or expression (e.g. not 200) tallied from origin responses.'

export const WAF_RESPONSE_TIME_HELP = join(
  'Time (seconds) — window for Response Count',
  '',
  'What it is',
  '• Seconds over which matching response codes are counted.',
  '',
  'How it works',
  '• Rolling window paired with Response Count.',
  '',
  'When to use',
  '• Short windows for aggressive scanners; longer for slow brute force.',
  '',
  'When not to use',
  '• Too short may miss slow attacks; too long delays enforcement.'
)

export const WAF_RESPONSE_TIME_BLURB =
  'Rolling seconds used with Response Count.'

export const WAF_RESPONSE_COUNT_HELP = join(
  'Response Count — how many matching statuses trip the rule',
  '',
  'What it is',
  '• Number of matching origin responses inside Time before Behavior.',
  '',
  'How it works',
  '• Only responses whose status matches Response Code are counted.',
  '',
  'When to use',
  '• Ban after N failed logins or N not-found probes.',
  '',
  'When not to use',
  '• Count 1 is harsh — a single 404 can block a user.'
)

export const WAF_RESPONSE_COUNT_BLURB =
  'Matching responses inside Time before Behavior runs.'

export const WAF_HEADER_NAME_HELP = join(
  'Header — which request header is inspected',
  '',
  'What it is',
  '• Header name to evaluate (preset or custom).',
  '',
  'How it works',
  '• Choose a common header or Customize and type your own name.',
  '• Compared to Value with the Block Mode you select.',
  '',
  'When to use',
  '• Require security headers, block bad Origin/Referer, stop cookie abuse.',
  '',
  'When not to use',
  '• Custom names must match the real header spelling (case conventions vary).'
)

export const WAF_HEADER_NAME_BLURB =
  'Pick a preset header or Customize to type a name. Matched against Value below.'

export const WAF_HEADER_VALUE_HELP = join(
  'Value — expected header contents',
  '',
  'What it is',
  '• String compared to the selected header’s value.',
  '',
  'How it works',
  '• Used with Block Mode: If match / If not match.',
  '',
  'When to use',
  '• Exact tokens, forbidden substrings, or required client markers.',
  '',
  'When not to use',
  '• Overly broad values block legitimate browsers — keep them specific.'
)

export const WAF_HEADER_VALUE_BLURB =
  'Compared to the header contents using Block Mode.'

export const WAF_HEADER_BLOCK_MODE_HELP = join(
  'Block Mode — when a match triggers Behavior',
  '',
  'What it is',
  '• Whether presence or absence of Value causes a block.',
  '',
  'How it works',
  '• If match — block when the header value matches.',
  '• If not match — block when it does not match (require the value).',
  '',
  'When to use',
  '• If match to ban bad tokens; If not match to require a known-good header.',
  '',
  'When not to use',
  '• If not match on optional headers will block clients that omit them.'
)

export const WAF_HEADER_BLOCK_MODE_BLURB =
  'If match blocks when Value matches. If not match blocks when it does not.'
