# Phone pairing on Vercel

The deployed `POST https://simlab-edu.vercel.app/api/remote/room` returned HTTP 500 with `ENOENT: no such file or directory, mkdir '/var/task/scratch'` on 18 December 2026. This was reproduced against the actual URL, separately from local tests.

Changes:

- Vercel writes optional pairing registrations under the operating system's temporary directory. A failed registration read/write no longer aborts creation or joining of a live local room.
- Online clients pair through Supabase Realtime: the live laboratory must acknowledge the phone's session and request nonce. A PIN without a live laboratory times out. Online clients do not depend on per-instance HTTP room state, local files or a persistent SSE process.
- Motion acknowledgements measure the actual phone-to-laptop round trip. The existing signal freshness, hold-to-pour, pose, alignment and content gates remain in use. Replaced phone sessions cannot send commands or reclaim the room through delayed requests.
- Local Wi-Fi and the explicit private HTTP gateway keep their HTTP/SSE transport.
- The pairing dialog shows PIN and QR together at 375 × 667. A failed setup shows a retry action instead of an empty PIN and a waiting message. Instructions expand on demand. Realtime connection status clears when the phone leaves; closing with Escape restores focus.

Validation completed before deployment:

- Full `npm test`, type checking, lint (pre-existing warnings only) and production build.
- Registry read/write failure tests and temporary-path selection; protocol tests for missing hosts, session replacement, delayed requests, bidirectional commands, motion acknowledgements and cleanup.
- Isolated live Supabase test using two separate clients and a unique QA topic: 20 motion packets at 20 Hz, all 20 acknowledged, two-way actions; measured p95 RTT 131.2 ms in that run. No server room registration or database migration was used.
- HTTP/SSE local compatibility test: 23 ordered packets, transfer, release, stale orientation, loss of signal and feedback.
- Interactive browser at 375 × 667 through `simlab.localhost`: both PIN and QR visible, actual Realtime pairing and 18% transfer during a 2.2-second hold. A real local server interruption produced the compact retry state, with the invalid PIN/QR area hidden.
- Final browser build: network errors use Vietnamese copy, retry restored a valid PIN after restarting the server, Escape closed the dialog and returned focus, and the disconnected phone no longer left an active connection label. Copy and close controls retain readable contrast. The standard local preview was left at `http://127.0.0.1:3001/lab/3d?subject=chemistry&experiment=chemistry-free` with a valid LAN pairing URL.

The Vercel production URL is not updated merely by editing or building locally. It must receive these source changes and be redeployed with the existing `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` (or corresponding publishable key configuration). No new database table or service-role key is required. Actual iPhone/Android motion accuracy is separate from these browser and transport checks.
