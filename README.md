# Forge website premium details preview

Proposed branch: `forge-website-premium-details-preview`
Do not merge live without Denis approval. No GitHub push made.

Blocker: existing local repo clone content failed execution-risk check, so it was not run, copied, built or rendered. This pack is an independent portable layer built from live page copy/structure. Parent must ask Denis before processing repo content, or apply manually in main chat after approval card.

Files:
- premium-details.css — 1 section card transitions, 2 view-transition/page wipe, 3 parallax layer, 4 scroll reveals, 5 desktop cursor tilt, 6 media showcase rail, 7 button/FAQ micro-interactions, reduced-motion off switch.
- premium-details.js — IntersectionObserver reveals, rAF parallax, fine-pointer tilt, showcase progress, internal-link wipe. WhatsApp links untouched.
- screenshots/phone.png, screenshots/desktop.png — design boards, not live renders.

Integration on current main:
1. Add CSS/JS files, link in index and privacy.
2. Add `section` class to existing sections, `reveal` to headings/cards, `tilt` to Strong/Athletic/Lean and training cards, `data-parallax` to hero media.
3. Add showcase section using existing site images + Forge Train/Fuel/Progress screens, lazy-load below hero.
4. Add page-wipe div. Preserve all copy, prices if present, WhatsApp hrefs.
5. Test phone/desktop, reduced motion, FAQ, sticky CTA, privacy transition, Lighthouse mobile.

Tests done: node --check premium-details.js passed. Live copy checked 2026-12-29. No repo build/render due blocker above.

## Reviews strip
Above free consultation CTA: Recent Google reviews. 9 five-star and 1 four-star from latest 10 reviews. No invented overall rating.
