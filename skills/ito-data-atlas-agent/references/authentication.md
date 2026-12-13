# Authentication and recovery

## Authentication and return handoff

The current developer API uses a scoped API key. Obtain it only through the
host's approved secret provider, pass it in memory to the SDK or Bearer header,
and never place it in chat, command arguments, screenshots, reports, or
committed files. Validate it with the smallest documented read and record only
status, SDK version, scopes (when returned), and timestamp.

If a future canonical client documents device authorization, use this flow:

1. Preserve the originating agent/task identifier and the pending read-only
   request before starting login.
2. Ask the client to begin device login. Show only its verification URL and
   device code. Never print, echo, log, persist, or place an API key, access
   token, refresh token, or secret in chat or command arguments.
3. Yield control for the user to approve in their existing signed-in Itô
   account. Do not automate the approval page or claim success from page state.
4. On callback or resumed execution, return to the originating agent, validate
   the credential through the documented read-only auth probe, and resume the
   saved request once.
5. Record only the auth status, client version, scope, and timestamp—never the
   credential.

Device-login timeout or cancellation leaves the request pending and returns a fresh
login option. A revoked or expired credential requires a new device flow. A
permission error must name the missing read scope without asking for a broader
scope. For rate limits, honor the server retry delay and cap retries. For a
network timeout before any response, use bounded backoff. After an ambiguous
failure or response, do not retry a request that could mutate state; surface the
error and require human review. Authentication failure must never relabel
cached, fixture, anonymous, or fabricated Itô data as an authenticated result.
A documented anonymous edge read may still be returned with
`access_mode: anonymous` and its cache/source headers preserved.

