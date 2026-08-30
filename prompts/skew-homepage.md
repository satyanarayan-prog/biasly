# Implementation Prompt: Skew Homepage Layout

## Goal
Implement the homepage UI based on the visual layout in the attached screenshot. Update `components/home-page.tsx` to render a 3-column grid of vertical cards (image top, text bottom), simplify the bias meter (no ruler scale ticks), and adjust the background color.

## Skills Read
* `node_modules/next/dist/docs/` for Next.js layout patterns.

## Existing Code Inspected
* [globals.css](file:///c:/Users/satya/OneDrive/Desktop/jsm-skew/app/globals.css) (color and page bg variables)
* [home-page.tsx](file:///c:/Users/satya/OneDrive/Desktop/jsm-skew/components/home-page.tsx) (homepage structure and rendering loop)

## Decisions or Assumptions
* **Layout**: The grid will be structured as `grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6`.
* **Card**: Vertical cards instead of horizontal ones. Top half is the image placeholder, bottom half is details.
* **Bias Meter**: Remove the ruler markings (`0%`, `50%`, `100%`) under the bias meters inside the news cards. The labels inside the bar will be: `L {left}%` (red), `Center {center}%` (gray), `Right {right}%` (blue).
* **Background Color**: Use `#F6F5F2` (or light neutral) for the homepage background so the white cards pop nicely.
* **Images**: Image container in cards will keep the local CSS placeholder (geometric pattern) to avoid next/image CDN network dependencies.
* **Branding**: Header and footer will display `biasly News` as shown in the screenshot.

## Files Likely to Change
* `app/globals.css`
* `components/home-page.tsx`

## Implementation Requirements

### 1. CSS Background Update
* Set page background to `#F6F5F2` for the main content area in the homepage, while keeping card backgrounds `#FFFFFF`.

### 2. Component Refactoring in `components/home-page.tsx`
* **Article Card**:
  * Render vertical card: `flex flex-col h-full bg-white rounded-[12px] border border-[#E5E7EB] shadow-[0_4px_12px_rgba(0,0,0,0.08)] hover:shadow-[0_12px_24px_rgba(0,0,0,0.12)] overflow-hidden`.
  * Top portion: Local image gradient/SVG placeholder, aspect-ratio `1.5/1` (approx `aspect-[1.5/1]`), info icon overlayed top-right.
  * Padding: `p-5 flex flex-col justify-between flex-1`.
  * Content:
    * `Politics • United States` metadata (size 11px, color `#6B7280`).
    * Title: `text-[16px]` or `text-[17px]` font-bold, leading-tight, hover:text-blue-700.
    * Bias Meter: Contiguous bar with L {left}%, Center {center}%, and Right {right}% segments. No labels/ticks underneath.
    * Footer: `{sources} sources` count label (semibold, size 13px).
* **Grid**:
  * Main cards container: `<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">`
  * Outer section width: `max-w-[1280px] mx-auto px-6`.

## Acceptance Criteria
* The homepage matches the vertical 3-column card grid in the screenshot.
* Individual cards contain vertical content stacks.
* Bias meters inside the cards omit the ruler scale lines.
* Code passes linting and compilation checks.

## Checks to Run
* `npm run typecheck`
* `npm run lint`
* `npm run build`

