# Implementation Prompt: Homepage Mobile View Responsiveness Fix

## Goal
Fix the horizontal layout overflow and clipping on mobile viewports (~375px, 390px, 430px) on the homepage. Ensure the utility bar, header navigation, topic chips, and article cards scale down and fit perfectly on all mobile viewports while preserving all desktop elements, design, and functionality.

## Skills Read
* `node_modules/next/dist/docs/` for responsive Tailwind design guidelines.

## Existing Code Inspected
* [home-page.tsx](file:///c:/Users/satya/OneDrive/Desktop/jsm-skew/components/home-page.tsx) (components and layout properties)

## Decisions or Assumptions
* **Branding & Buttons**: Preserve both the "Subscribe" and "Login" buttons on mobile viewports by responsively scaling down padding, text sizes, and container gaps.
* **Branding Logo**: Responsively scale logo text sizes (`biasly` text to `text-[1.5rem]` on mobile, `text-[2rem]` on desktop).
* **Utility Bar**: Make it wrap vertically on mobile (`flex-col text-center`) and horizontally on desktop (`lg:flex-row lg:justify-between`), preventing any text lines from pushing past the screen bounds.
* **Topic Chips**: Add `w-full min-w-0` to the scrollable topic chips container to prevent it from stretching the main header flex container.
* **Padding & Spacing**: Use responsive horizontal padding (`px-4 sm:px-6`) and vertical margins (`py-4 sm:py-5`, `gap-4 sm:gap-6`) across layout shells.
* **No global overflow masks**: Do not mask overflow using `overflow-x-hidden` on `body` or `html`; resolve the actual width issues of child elements.

## Files Likely to Change
* `components/home-page.tsx`

## Implementation Requirements

### 1. Responsive UtilityBar
* Update outer container: `flex flex-col gap-2 items-center text-center lg:flex-row lg:justify-between lg:text-left`.
* Adjust horizontal text elements to wrapping layout groups so they do not exceed 320px width on mobile.

### 2. Responsive MainNav Header
* Main container padding: `px-4 sm:px-6 py-4 sm:py-5 gap-4 sm:gap-6`.
* Brand logo:
  * Container `text-[1.5rem] sm:text-[2rem]` for brand text, and subtext `text-[0.65rem] sm:text-[0.76rem]`.
* Menu icon button: `h-9 w-9 sm:h-10 sm:w-10`.
* Action Buttons (Subscribe & Login):
  * Change both button paddings on mobile to `px-3 py-1.5` and font sizes to `text-[12px]`. On desktop (`sm` and up), keep `px-5 py-2.5 text-body-small`.
  * Adjust button group gap: `gap-2 sm:gap-3`.

### 3. Category Chips Navigation
* Add `w-full min-w-0` to the `<nav>` container for topic chips to ensure flexbox constraints force horizontal scrolling instead of width expansion.

### 4. Spacing & Card Container
* Content section padding: `px-4 sm:px-6 pb-8 pt-6 sm:pt-10`.
* Vertical card flex wrapper: Ensure no fixed margins or widths cause stretching.

## Acceptance Criteria
* Homepage fits cleanly inside a 375px, 390px, and 430px mobile screen width.
* Both buttons (Subscribe & Login) are fully visible in the header without truncation or clipping.
* No horizontal scrollbar is present on the page.
* Core layout looks identical to desktop view when viewed on large screens.
* TypeScript compilation and ESLint run without errors.

## Checks to Run
* `npm run typecheck`
* `npm run lint`
* `npm run build`

