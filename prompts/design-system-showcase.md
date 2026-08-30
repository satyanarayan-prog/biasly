# Implementation Prompt: Design System Showcase

## Goal
Build the design system foundations as a standalone module first. This includes wiring custom tokens into `app/globals.css`, creating reusable primitive components (Button, Chip, BiasMeter, Card), and building a dedicated `/design-system` page that showcases the interactive design system matching the UI reference screenshots.

## Skills Read
* `node_modules/next/dist/docs/` for App Router directory conventions and layout setup.

## Existing Code Inspected
* [globals.css](file:///c:/Users/satya/OneDrive/Desktop/jsm-skew/app/globals.css) (CSS tokens and custom utilities)
* [home-page.tsx](file:///c:/Users/satya/OneDrive/Desktop/jsm-skew/components/home-page.tsx) (Homepage and primitive components)

## Decisions or Assumptions
* **Primitives**: Reusable primitives will be created under `components/ui/` or similar structure (e.g. `components/ui/button.tsx`, `components/ui/chip.tsx`, `components/ui/bias-meter.tsx`, `components/ui/card.tsx`) to isolate them.
* **Showcase Page**: Built at `app/design-system/page.tsx`. It will display the visual guide panels (Brand, Colors, Typography, UI Elements, Icons, Card Example, Spacing, Grid, Shadows, Border Radius) to mirror the spec sheet.
* **Branding**: The brand logo on the showcase page and UI will say "Skew News" rather than "biasly News" to align with the workspace repo name `jsm-skew` as seen in the user's reference images.
* **Images**: Image container in Card Example will use the local CSS/SVG gradient placeholder as requested.

## Files Likely to Change
* [globals.css](file:///c:/Users/satya/OneDrive/Desktop/jsm-skew/app/globals.css)
* [button.tsx](file:///c:/Users/satya/OneDrive/Desktop/jsm-skew/components/ui/button.tsx) [NEW]
* [chip.tsx](file:///c:/Users/satya/OneDrive/Desktop/jsm-skew/components/ui/chip.tsx) [NEW]
* [bias-meter.tsx](file:///c:/Users/satya/OneDrive/Desktop/jsm-skew/components/ui/bias-meter.tsx) [NEW]
* [card.tsx](file:///c:/Users/satya/OneDrive/Desktop/jsm-skew/components/ui/card.tsx) [NEW]
* [page.tsx](file:///c:/Users/satya/OneDrive/Desktop/jsm-skew/app/design-system/page.tsx) [NEW]

## Implementation Requirements

### 1. Primitive UI Components
* **Button** (`components/ui/button.tsx`):
  * Variant options: `primary`, `secondary`, `outline`, `text`.
  * Renders both active and disabled states correctly.
  * Extends native HTML button attributes.
* **Chip** (`components/ui/chip.tsx`):
  * Fully rounded chip with custom category labels and a trailing `+` icon.
* **BiasMeter** (`components/ui/bias-meter.tsx`):
  * Horizontal contiguous bar showing left, center, right segments and ruler scale markings.
* **Card** (`components/ui/card.tsx`):
  * Horizontal layout matching the design card example using local image placeholder.

### 2. Showcase Page Layout (`app/design-system/page.tsx`)
* Group the sections inside cards with light gray borders (`#E5E7EB`) and background `#FFFFFF`.
* **BRAND section**: Render "Skew News" with bold title, news badge, and tagline.
* **COLORS section**: Render swatches showing hex codes, labels, and colors.
* **TYPOGRAPHY section**: Display size comparisons for H1-Caption.
* **UI ELEMENTS section**: Render button state matrix (Primary, Secondary, Outline, Text x Default, Disabled), chips, and bias meters.
* **ICONS section**: Displays the line icons set (2px stroke, round caps).
* **CARD EXAMPLE section**: Renders a card.
* **SPACING, GRID, SHADOWS, BORDER RADIUS sections**: Visual cards showing blocks/values.
* **Footer**: Full width dark bar with Skew news mark, version v1.0, and date.

## Security Requirements
* Keep components clean of any server-side dependencies.

## Acceptance Criteria
* The `/design-system` page builds successfully and matches the provided reference images.
* Reusable components function as standalone UI units.
* TypeScript compilation and ESLint run without errors.

## Checks to Run
* `npm run typecheck`
* `npm run lint`
* `npm run build`

## Manual Test Steps
1. Navigate to `http://localhost:3000/design-system`.
2. Compare the screen visuals with the reference screenshots.
3. Validate typography hierarchy, colors, button styles, chips, and contiguous bias meter rendering.

