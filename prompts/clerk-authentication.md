# Prompt: Clerk Authentication Integration (Updated)

## Goal
Implement Clerk authentication in biasly/Skew News using `@clerk/nextjs`. Force authentication when users try to view individual articles (`/article`), redirecting them to `/sign-in`. Provide sign-up and login buttons in the header that link directly to their respective pages.

## Skills Read
- `.agents/skills/clerk`
- `.agents/skills/clerk-setup`
- `.agents/skills/clerk-nextjs-patterns`

## Existing Code Inspected
- [package.json](file:///c:/Users/satya/OneDrive/Desktop/jsm-skew/package.json) - Next.js version is 16.3.3.
- [app/layout.tsx](file:///c:/Users/satya/OneDrive/Desktop/jsm-skew/app/layout.tsx) - Root layout where `<ClerkProvider>` will wrap the body.
- [components/home-page.tsx](file:///c:/Users/satya/OneDrive/Desktop/jsm-skew/components/home-page.tsx) - Contains navigation header buttons ("Subscribe" and "Login") in `MainNav`.

## Decisions or Assumptions
1. **Next.js 16 Compatibility**: Next.js 16 uses React 19. Install `@clerk/nextjs`.
2. **Rename Middleware to Proxy**: In Next.js 16, `middleware.ts` is renamed to `proxy.ts` at the root of the project.
3. **Protected and Public Routes**:
   - Public: `/` (homepage), `/sign-in(.*)`, `/sign-up(.*)`, `/api/(.*)`.
   - Protected: `/article(.*)`. Any access to article details requires authentication.
4. **Respective Pages for Auth**:
   - Create sign-in page at `app/sign-in/[[...sign-in]]/page.tsx` using Clerk's `<SignIn />`.
   - Create sign-up page at `app/sign-up/[[...sign-up]]/page.tsx` using Clerk's `<SignUp />`.
   - Configure environment variables to tell Clerk where these pages are.
5. **Header Buttons**:
   - Change "Subscribe" to "Sign Up" linking to `/sign-up` when signed out.
   - Change "Login" to link to `/sign-in` when signed out.
   - When signed in, show the UserButton component and hide the Sign Up/Login buttons.

## Files Likely to Change
1. [package.json](file:///c:/Users/satya/OneDrive/Desktop/jsm-skew/package.json)
2. [app/layout.tsx](file:///c:/Users/satya/OneDrive/Desktop/jsm-skew/app/layout.tsx)
3. [components/home-page.tsx](file:///c:/Users/satya/OneDrive/Desktop/jsm-skew/components/home-page.tsx)
4. [proxy.ts](file:///c:/Users/satya/OneDrive/Desktop/jsm-skew/proxy.ts) (New file)
5. [app/sign-in/[[...sign-in]]/page.tsx](file:///c:/Users/satya/OneDrive/Desktop/jsm-skew/app/sign-in/[[...sign-in]]/page.tsx) (New file)
6. [app/sign-up/[[...sign-up]]/page.tsx](file:///c:/Users/satya/OneDrive/Desktop/jsm-skew/app/sign-up/[[...sign-up]]/page.tsx) (New file)
7. [.env.local](file:///c:/Users/satya/OneDrive/Desktop/jsm-skew/.env.local)

## Implementation Requirements
1. **Package Installation**:
   - `npm install @clerk/nextjs`
2. **Provider Setup**:
   - Wrap the layout body in `<ClerkProvider dynamic>`.
3. **Route Logic (`proxy.ts`)**:
   - Allow `/`, `/sign-in`, `/sign-up`, and `/api/*`.
   - Block and protect `/article`.
4. **Header Auth Buttons**:
   - Render "Sign Up" and "Login" buttons linking to `/sign-up` and `/sign-in` when signed out.
   - Render `<UserButton />` when signed in.

## Security Requirements
- Ensure `CLERK_SECRET_KEY` remains server-side only.

## Acceptance Criteria
- Access to `/article?id=...` redirects unauthenticated users to `/sign-in`.
- Header buttons link to `/sign-in` and `/sign-up` respectively.
- App builds and passes linting and typechecking.
