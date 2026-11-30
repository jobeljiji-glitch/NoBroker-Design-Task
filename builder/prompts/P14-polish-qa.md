# P14 · Polish, QA and release
## Do
1. Visual QA against builder/05: spacing on the 4/8 grid, one type scale, consistent radii, icon weights, status chips identical everywhere, LoanStepper identical everywhere, brand red used with restraint.
2. Copy QA: tone, plurals, ₹ formatting (en-IN), IST times, no lorem, no placeholder names, consistent terms ("Security desk", "held, not paid").
3. Responsive QA at 360×800, 390×844, 402×874, 440×956 and desktop 1440×900: no overflow, sticky CTAs above the home indicator, sheets reachable.
4. Motion: transitions smooth, `prefers-reduced-motion` respected, no layout shift.
5. Accessibility: labels on icon buttons, focus order, contrast ≥ 4.5:1, 44 px targets.
6. Performance: images lazy-loaded, first load < 2 s on 4G; Lighthouse ≥ 90 for performance and accessibility on mobile.
7. Open Graph meta (title, description, preview image of the device frame) so the shared link looks good. Favicon.
8. README: what it is, live link, how to use the demo, research summary, tech stack, credits.
9. Final pass through all chapters of the guided demo from a fresh Reset, on desktop and on a phone. Fix everything found.
## Accept when
Zero console errors, a clean run of the guided demo, and the live link works logged out. Commit "P14 polish and release" and push. Write the final punch list into builder/PROGRESS.md.
