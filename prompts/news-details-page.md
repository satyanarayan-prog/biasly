# Implementation Prompt: News Details Page

## Goal
Implement the detailed news article view and bias analysis page based on the layout and widgets shown in the visual reference. Add the new route at `app/article/page.tsx`, and update homepage card links to navigate to it.

## Skills Read
* `node_modules/next/dist/docs/` for App Router sub-page routing setup.

## Existing Code Inspected
* [home-page.tsx](file:///c:/Users/satya/OneDrive/Desktop/jsm-skew/components/home-page.tsx) (header and footer components)

## Decisions or Assumptions
* **Branding**: The page will render the same `biasly News` header and footer.
* **Layout**: Desktop will display a two-column grid (article left, sidebar right). Mobile will stack the sidebar widgets below the article body.
* **Images**: Keep all images as styled local CSS placeholders to avoid Next.js image caching/timeout/404 issues.
* **Sidebar Cards**: Include interactive styling for "Bias Analysis", "AI Summary", and "Source Breakdown" widgets.
* **Navigation**: Links on homepage article cards will point to `/article?id=1`. If `id` matches or falls back, the page displays the Trump / Iran peace deal analysis.

## Files Likely to Change
* `components/home-page.tsx`
* `app/article/page.tsx` [NEW]

## Implementation Requirements

### 1. New Subroute `app/article/page.tsx`
* **Article Header**:
  * Category breadcrumb: `Politics • United States` (size 12px, font-medium, color `#6B7280`).
  * Page Title: H1 font-bold, `text-3xl` (`text-[32px]`), leading `1.2`, margin below.
  * Metadata Line: Author `By David Morgan`, Date `May 31, 2026`, Read duration `12 min read`, aligned horizontally.
  * Actions bar on right: inline text "Save" and bookmark SVG, inline text "Share" and share SVG, ellipses SVG.
* **Article Main Image**:
  * Local CSS/SVG placeholder card with aspect `1.78/1` and caption text below: `President Donald Trump in the Cabinet Room at the White House, Washington, D.C., May 30, 2026. Photo: Andrew Harrer/Getty Images` (size 11px, color `#6B7280`).
* **Bias Distribution Panel**:
  * Standalone card with title `Bias Distribution`, contiguous bar (`L 20%`, `Center 31%`, `Right 49%`), and source label inside.
* **Article Body**:
  * Render the full story text paragraphs:
    * Paragraph 1: "The Trump administration has sent Iran a revised nuclear deal proposal..."
    * Paragraph 2: "The new proposal, delivered through intermediaries in Oman..."
    * Paragraph 3: "This is a take-it-or-leave-it proposal, a senior administration official told..."
    * Paragraph 4: "Iran has not yet officially responded to the proposal. However, Iranian Foreign..."
    * Paragraph 5: "The revised proposal comes after several rounds of indirect talks between U.S. and Iranian..."
    * Paragraph 6: "European allies have urged both sides to continue negotiations. We believe..."
    * Paragraph 7: "Israel, which has long opposed the 2015 nuclear deal with Iran, praised the..."
    * Paragraph 8: "The fate of the proposal now rests with Iran, as global attention remains..."
* **Related Stories Section**:
  * Header H2: `Related Stories` (text-2xl, semibold).
  * 2-column grid displaying related articles (Iran Says It Will Not Negotiate..., Bipartisan Group Urges..., US Sanctions More..., What's in the 2015..., Oman Hosts Another..., Israel Reaffirms...). Renders horizontal/card layouts with small thumbnails.
* **Sidebar Columns (Right Side)**:
  * **Bias Analysis**:
    * Overall Bias title, `Right 49%` colored blue, and proportion progress bars (`Left 20%`, `Center 31%`, `Right 49%`).
    * Explanation paragraph and button `How We Analyze Bias`.
  * **AI Summary**:
    * Generated date, bulleted summaries, and button `Provide Feedback`.
  * **Source Breakdown**:
    * Totals distribution, source breakdown rows, and a table listing publications (Fox News, CNN, WSJ, Reuters, etc.) showing their bias levels.
    * Button `View All Sources`.
* **Newsletter Section**:
  * Full width warm-gray bar above the footer with title `Stay Informed. Stay Balanced.`, input for email, and Subscribe button.

## Acceptance Criteria
* The sub-page `/article` renders successfully on both desktop and mobile viewports.
* Two-column layout structure correctly stacks on mobile without horizontal overflow.
* Colors, border tokens, shadows, and fonts are consistent with the design system.
* TypeScript and linter checks pass with zero errors.

## Checks to Run
* `npm run typecheck`
* `npm run lint`
* `npm run build`

