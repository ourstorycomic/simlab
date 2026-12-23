# SimLab interactive practice books

The library is at `/books`. The initial edition contains three original, supplemental THPT books, six lessons each, with 36 self-check questions. It is explicitly presented as an 18-lesson starting collection, not a complete replacement for official textbooks.

## Reference and independent implementation

The local `superbook3d-local/README.md` identifies the reference as a public-site archive and explicitly provides no redistribution permission for its original brand, source, books or artwork. It was inspected to understand shelf navigation, a reader with table of contents, a live model alongside text, self-check activities and browser progress. No reference code, content, cover, font or model was copied into the application. SimLab implements those mechanisms independently in React with new lesson text, its existing licensed model inventory and original procedural diagrams. Do not stage or publish the reference archive.

## Reader behavior

- Open table of contents on desktop, searchable drawer on smaller screens, highlighted active lesson, previous/next lesson, browser back navigation and Alt+arrow shortcuts.
- Text beside a lazy-loaded 3D model; touch/mouse orbit and zoom, keyboard range inputs, labeled part buttons, reset and static 2D fallback.
- Explicit assumptions and qualitative/quantitative distinction in each lesson. Reference links point to the corresponding OpenStax science sections. The Boyle lesson is isothermal; the pendulum uses the small-angle approximation; titration uses dilute strong acid/base at 25°C including water autoionization.
- Chemistry lessons use existing reaction/video bindings and existing full lab routes. Biology reuses the application's GLB models, with normalized bounds and labeled cell landmarks.
- Progress, bookmarks, answers and notes are browser-local, separated by current account or guest. No cross-device sync is claimed. Completing a lesson requires both correct answers and an explicit completion action.
- Optional guides reuse the existing completed/skipped persistence mechanism. No camera or sensor permission is requested to read or manipulate the book.
- Reduced motion is respected for page transitions; 3D stops continuous rendering while paused or hidden. Models remain separate bundles from the library and reader text.

## Verification

`npm run test:books` validates scientific readouts, all lesson/quiz/lab/video/model bindings, recovery of stored progress, account isolation, invalid saved data and storage failure. `SIMLAB_TEST_URL=http://127.0.0.1:3001 npm run test:books:http` checks the running reader and every lesson. Run the existing suite and production build before publication.

Verified for this change: the existing full regression suite, the book suite (including all eight model-bounds corners at five narrow/wide aspect ratios), TypeScript, lint, production build, HTTP/SSR checks of all 18 book lessons and the existing 20 physics lessons. Existing lint/MediaPipe warnings remain outside this change. The browser tool reported that local browser access was unavailable in this chat, so GPU drawing, visual layout, touch gestures and real-device behavior have **not** been interactively verified in this session. HTTP and geometry tests do not establish those results.
