# Look Sheet: atlas-agent

## Signature Idea

This product feels like a map room at night with a pond outside the
window, so everything looks and moves like lamplight over paper maps
and still water.

## Color

One dark canvas, one light canvas, one accent.

- Dark canvas #0E1512, surface #17211B, surface 2 #1F2C24, text
  #E9EDE7, muted #93A08F, border #26332A, border strong #3A4A3E.
- Light canvas #F1EFE4, surface #E9E6D6, surface 2 #DFDCC8, text
  #1B241D, muted #5A6856, border #CFCDB6, border strong #A9AC93.
- Accent, both themes: field khaki #C9A227. Accent text is khaki on
  dark, dark olive #6E5710 on light. On accent: #0E1512.
- States only: ok sage #8FBF8A dark / #2F6B33 light, danger clay
  #E08070 dark / #A83A2E light. Code background #0B100D dark /
  #E4E1D0 light.
- The water lily is warm white #F5F2E8 in both themes: it is a
  flower, not text, so it never flips with the theme.
- No gradients across the page, no glows, no violet, no indigo.
  The pond is the one place a tone shift lives, and it stays inside
  one neutral: darker at the edges, a little lighter toward the
  middle. Moonlight is khaki at low opacity, never white light.

## Type

- Interface: Space Grotesk 400, 500, 600. Tabular numerals on
  counts, timers and usage.
- Display: Newsreader 500 for the two large headlines only
  ("Today" on Home, "What should I do?" on the empty chat).
- Script: Great Vibes 400 for the script accent only (the date line
  under "Today", the "do?" in the empty headline).
- Display faces are bundled from @fontsource; the Google Fonts link
  stays as the fallback for GitHub Pages.

## Shape

- Softly rounded everywhere. Cards 12px, controls 8px, small
  details 6px, composer 20px.
- One line style: 1px hairlines in border color. One icon stroke:
  1.5, in the color of the text role. No emoji.
- Texture: a faint 32px map grid on the canvas, plus a 160px grid
  under it, both in border color at 5 and 9 percent. Nothing else.

## Space

- Airy and slow. 264px rail, 720px column, 360px drawer. Sections
  breathe at 32px; rows sit on the 4px grid.

## Movement personality

Calm and precise. Exactly one curve: cubic-bezier(0.22, 1, 0.36, 1).
Quick 150ms for hover and press feedback and popovers. Standard
300ms for card, message and drawer entrances. Slow 400ms for the two
route draws, each with a 100ms delay. The pond moonlight drifts once
over 2400ms with a 200ms delay and settles, never looping. The
ripple rings settle once with it. Entrances rise 6px and fade. Press
scale 0.96. Under reduced motion, movement stops, the live dots go
static, the two opacity-only fades keep a short 150ms fade, and the
pond light sits still at its settled opacity.

## The Signature Moment

The coded moonlit pond on Home: contour lines, lily pads, one white
water lily, ripple rings, a compass rose, reeds at the far bank, and
the khaki route drawn across the water. Moonlight drifts once over
2400ms and settles; a second patch of light follows the pointer by
up to 16px sideways and 8px down, then fades. The supporting moment
is the route line drawing itself down the plan steps, with a khaki
current-position dot on the running step.

## Ledger check (Step 4)

Checked against ~/workspace/design-ledger.md. This is the atlas-agent
row itself, unchanged in idea and anchors. Against the other ten:
only leo shares Newsreader headlines and Calm and precise movement,
and atlas stays distinct on accent (khaki vs amber), corners (12/8
vs 8/12/20) and hero (moonlit pond vs lamplight rule). No other row
shares two or more of accent family, headline font, corner style,
movement personality and hero layout. No row added; this project
already has one.
