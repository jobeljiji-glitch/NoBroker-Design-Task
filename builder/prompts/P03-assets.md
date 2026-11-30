# P03 · Assets: photos, avatars, illustrations

> **Revisions to apply:** Image paths must match `src/data/seed.ts` exactly: `public/img/items/<item-id>-<n>.webp` (n = 1..photoCount; lazy items have none), `public/img/people/<resident-id>.webp` for all 15 residents + `ramesh.webp` (guard), `public/img/stickers/{thank_you,lifesaver,neighbour_of_the_year}.svg`, `public/img/illustrations/*.svg`. Also make 'sample' pickup/return photos for the drill: `drill-pickup-<n>.webp` (slightly different angle/light than the owner's) and one `drill-return-1.webp`.
## Build
1. For every seed item, download 1–3 royalty-free photos (Unsplash or Pexels) that match the real product type (drill with bits, aluminium ladder, Quechua-style dome tent…). Save as optimised WebP (≤ 120 KB, 1200 px long side, consistent 4:3 crop) to `public/img/items/<item-id>-<n>.webp`. The 3 slots per key item (drill, ladder, projector, tent, mattress) are: front, accessories laid out, label/model close-up.
2. Neighbour avatars: consistent set of 16 non-famous stock portraits (Indian faces, varied ages) or one illustrated style, in `public/img/people/`, square 256 px WebP.
3. 5 simple line illustrations (SVG, single brand-tint fill) for empty states: no results, nothing borrowed yet, no listings, all caught up, ask sent.
4. `public/img/CREDITS.md` listing every photo source URL and author.
5. Wire the images into the seed data via `import.meta.env.BASE_URL`.
If a download fails, pick another photo; never ship a broken image. No logos except product brand marks visible on the products themselves.

## Accept when
Every item and person has an image. The total `public/img` is under 6 MB. Commit "P03 assets" and push.
