# DPDPA User Consent — Prototypes

Clickable prototypes of the DPDPA consent pop-up (desktop) and bottom sheet (mobile web), based on the shared Figma file [DPDA_Form_Design](https://www.figma.com/design/obEKSWnAo90x4VRdFlIb7F/DPDA_Form_Design?node-id=1-218).

| Brand | Prototype | Notes |
|-------|-----------|-------|
| Zoya | [`zoya-consent/`](zoya-consent/) | Luxury variant: short first view, details inside “Customise preferences” |

## How to test

**Online:** https://piyush-titan.github.io/user-consent/ (once GitHub Pages is enabled; see below)

**Locally:** download or clone the repo and double-click `zoya-consent/index.html`. You don’t need a server or a build step.

- Desktop (768 px and wider) shows a centred pop-up; narrower screens show a bottom sheet. To check the mobile view, use Chrome DevTools device mode (e.g. iPhone SE, 375 × 667).
- The pop-up opens on page load. To reopen it, use **Open privacy preferences**.
- After **Apply**, the saved consent payload (JSON) appears on the page.
- To run the unit tests for the consent rules, open `zoya-consent/tests.html`. It should show `9/9 passed`.

## Zoya: expected behaviour

**First view (collapsed)**
- Title, a short line that names all five purposes, **Select all**, and **Customise preferences** with an “n of 5 selected” counter.

**Customise preferences (expanded)**
- Five purposes, each with a switch: Marketing & Promotions, Titan Encircle Rewards Program, Personalised Recommendations, Birthday & Anniversary, Feedback & Surveys.
- Every purpose except Personalised Recommendations has channel checkboxes: Email, WhatsApp, Call and Text Message.

**Consent rules**
- **Select all** turns every purpose and channel on. Unticking it turns everything off.
- If only some are on, **Select all** shows as half-checked (a dash).
- Turning a purpose on ticks all of its channels. Turning it off clears them.
- Unticking a purpose’s last channel turns that purpose off. Ticking any channel turns it on.

**Dismiss and save**
- **Not now**, ✕, Esc or clicking outside closes without saving. Unsaved changes are discarded, and reopening shows the last saved state.

**Accessibility**
- Keyboard focus stays inside the pop-up, and Esc closes it.
- When the section is collapsed, its contents can’t be reached with Tab.
- Animations switch off when the OS “reduce motion” setting is on.

## Status / known gaps

- **Brand styling:** Zoya fonts and colours are placeholders, marked `PLACEHOLDER: Zoya token` in `zoya-consent/styles.css`.
- **Wording:** all consent copy (title, subtitle, Select all, purposes, channels, Not now / Apply) is word for word from Figma. The only new copy is the Zoya intro paragraph under the subtitle, which still needs copy sign-off.
- **Scope:** this is a prototype; nothing is sent to a backend. The mobile sheet’s handle is visual only; there’s no swipe to close.

## Files

```
index.html                    brand list (GitHub Pages home)
zoya-consent/
  index.html                  demo page + consent dialog markup
  styles.css                  layout, modal ≥768px / bottom sheet below
  consent-state.js            consent rules (pure functions, window.ZoyaConsentState)
  consent-ui.js               renders purposes, wires interactions
  consent-state.test.js       unit tests for the rules
  tests.html                  browser test runner
```
