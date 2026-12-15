# Public fact-check boundary

The public Cloudflare service exposes a read model containing only `claims` rows with `review_state = 'reviewed'`, their `sources`, and public-safe `occurrences`. It never exposes local `requests`, checker errors, or raw agent output.

Public submissions create an inbox request only. Limit each IP to 5 requests/hour and 20/day, cap text at 1,200 characters, and require a challenge token. No public route can approve, run, or cancel research.

The author approves an inbox item in the public console. A Mac pull copies approved requests into the local `requests` table as `approved`; the local queue runs one restricted agent. After source validation, the author marks the local claim reviewed. A push copies that reviewed claim and its sources to the public read model, marks the public request done, and retains an audit link in each direction. The public service has no agent credential or execution capability.
