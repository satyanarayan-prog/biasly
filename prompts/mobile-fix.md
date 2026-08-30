# Implementation Prompt: Homepage Mobile View Fix

## Goal
Fix the horizontal layout overflow and clipping on mobile viewports (~375px) on the homepage. Adjust the utility bar, header navigation, and spacing containers to scale down cleanly on small screens.

## Skills Read
* `node_modules/next/dist/docs/` for responsive Tailwind design guidelines.

## Existing Code Inspected
* [home-page.tsx](file:///c:/Users/satya/OneDrive/Desktop/jsm-skew/components/home-page.tsx) (header and utility bar classes)

## Decisions or Assumptions
* **Utility Bar**: Hidden on screens under `sm` (`640px`) to prevent metadata text from overflowing.
* **Header Buttons**: Hide the secondary "Login" button on mobile viewports (`hidden sm:inline-flex`) and scale the primary "Subscribe" button to prevent it from pushing past the right margin.
* **Padding**: Decrease horizontal padding from `px-6` (24px) to `px-4` (16px) on mobile viewports for the header and top news grid container.

## Files Likely to Change
* `components/home-page.tsx`

## Implementation Requirements

### 1. Hide UtilityBar on Mobile
* Update `UtilityBar` main wrapper div classes: `hidden sm:block`.

### 2. MainNav Responsive Adjustments
* Update `MainNav` outer container wrapper div classes to adjust padding and gap on mobile: `px-4 sm:px-6 py-4 sm:py-5 gap-4 sm:gap-6`.
* Update the Login button class: `hidden sm:inline-flex`.
* Update the Subscribe button padding on mobile: `px-3 sm:px-5 py-2 sm:py-2.5`.

### 3. Homepage Container Spacing
* Update `HomePage` section wrapper element classes to adjust padding and margin on mobile: `px-4 sm:px-6 pb-8 pt-6 sm:pt-10`.

## Acceptance Criteria
* Homepage fits cleanly inside a 375px mobile screen width.
* There is no horizontal scrollbar or element truncation.
* Core navigation, branding logo, and primary action button (Subscribe) are readable and accessible.
* Changes pass typescript typecheck and linter tests.

## Checks to Run
* `npm run typecheck`
* `npm run lint`
* `npm run build`

