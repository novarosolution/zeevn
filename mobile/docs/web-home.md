# Website Home (web only)

The website's Home (`KankregHomeScreen`, web branch) is a stack of full-width sections. The native app has its own
Home (`components/store/*`, see `storefront-content.md`); nothing here touches it.

## Starting the storefront

Run `npm ci --include=dev` from `mobile` on a new checkout. From the repository root, `npm run web` launches Expo on port 8082. Check the configured `EXPO_PUBLIC_API_URL` if the catalog shows a retry action. The header, hero and categories can render before the API returns.

On first load or refresh, `public/index.html` shows the Zeevan logo while the bundle loads. Keep `public/zeevan-brand.png` in sync with `assets/zeevan-brand.png`. The app dismisses the loader when navigation is ready in `App.web.js`. Reduced motion skips the animation. If startup takes longer than 12 seconds, a reload link appears.

## Design language

| Piece | Where |
| --- | --- |
| Header, banner and category tiles | `src/components/kankreg/KankregSiteHeader.js` and `src/components/home/pantryStyles.web.js` |
| Gold / olive accents, radii, shadows, gradients, heading scale | `src/theme/webPremium.js` (`WP`, `webTitleSize`, `webHeroSize`) |
| Base colours (page, cards, ink) | `src/theme/kankregWeb.js` → `KANKREG_PALETTE` (the site palette; `WP.paper` / `WP.card` follow it) |
| Hover / press CSS (gold-sheen buttons, tile lift and link arrow) | `src/utils/webPremiumCss.js` — opt in with `className="zv-btn"`, `zv-tile`, `zv-tile-img`, `zv-link`, `zv-glass`; reduced-motion switches it all off |
| Eyebrow, serif title, section head, pill link | `src/components/home/webPremiumParts.js` (`WebEyebrow`, `WebSectionTitle`, `WebSectionHead`, `WebPillLink`) |
| Labels the redesign added | `src/content/webHomeContent.js` (`WEB_HOME_PREMIUM`) |
| Headings / body fonts | Fraunces + Hanken Grotesk, loaded from Google Fonts by `src/theme/webFonts.web.js` |

## Sections, top to bottom

| Section | File | Notes |
| --- | --- | --- |
| Header | `KankregSiteHeader.js`, `KankregMobileNav.web.js`, `StoreNavigationParts.js` | The desktop Shop dropdown and mobile drawer share category photos, search and branding. Selecting a category or Shop all clears previous shop filters. On small screens the header search button opens Shop with search focused. |
| Hero | `WebPremiumHero.web.js` | The ghee banner appears first. Remaining slides use admin content when available. The stacked phone layout uses `farm-phone-*.webp` and switches to wide `farm-desktop-*.webp` scenes at 680 px. Photos crossfade every 7.5 seconds while visible. Hover pauses rotation. Touch or focus stops it. Swipe or use the arrow keys while a banner link is focused to change products. Reduced motion disables rotation and transitions. The photo, headline and shop link change together when the next image loads. |
| Shop by category | `WebHomeIntroBand.js` | The admin category heading sits above four links. Each uses a photo, a description on wide screens and the same category filter as Shop. |
| Product sections | `WebHomeShop.web.js` and `homeStorefront.js` | Admin → Home sections controls names, order and product visibility. Prime comes first, then named groups alphabetically. Show prime and Show home sections control the two independently. Each group initially shows four cards. Mixed groups of five or more can be filtered by category. |
| From the Zeevan kitchen | `WebKitchen.web.js` | Edit the four two-serving recipes in `content/homeRecipes.js`. The first dish is featured. Each default banner opens its matching recipe. The dialog links to the relevant Shop category when it has an orderable, visible product. |
| From farm to spoon | `StoreFilms.web.js` | The farm and bilona films load posters first. Opening a film loads its video, and closing the dialog removes the player. |
| Ingredient guide | `WebNativeIngredientsSection.web.js` | Expand one entry at a time to read the kitchen tip and see its photograph. Edit `content/nativeIngredientsContent.js`. |
| Reviews | `HomeTestimonials.js` | Up to four recent comments from products shown on Home. The local preview labels sample reviews. The live page hides this section if there are no comments. |
| Common questions | `WebHomeShop.web.js` | Shows up to five questions from Admin → FAQs in their saved order. The same offline defaults as Support cover request failures. Saving an empty list hides the section. |

The web flags in `HOME_SCREEN_UI.web` control the recipe section and shortcuts, ingredient guide, films via the home extras setting, reviews and help. The previous promise, Why Zeevan, quality and certification panels are off on Home. Other pages retain their own footer settings.

## Product cards and search

`src/content/storeMedia.js` maps the seven editorial images to their matching products and sizes. The 480 px WebP files serve cards, thumbnails and bag items. The 1152 px versions serve the product gallery. Keep the two sizes in `public/atelier` alongside the silent farm and bilona MP4 excerpts and their posters. The photos are generated illustrations based on the supplied pack shots. The film excerpts come from the original project timeline and omit the old brand titles and soundtrack.

Links from `WebShoppingBag.web.js` carry the selected pack, for example `/product/demo-ghee?pack=500%20ml`. The product screen validates that pack against the current catalog. A missing or unavailable size falls back to the first option.

`ShopProductGrid.web.js` supplies the same pack selector and bag controls on Home and Shop. The lowest-priced pack is selected first. Changing packs updates the price, image, link and quantity. Home also shows the price per 100 ml or 100 g when the pack has a single measurable size. Coming soon, counter-only and unavailable items cannot be added online.

The recipe illustrations are optimized WebPs under `public/atelier`. Use `recipe-<id>.webp` for the reading view and `recipe-<id>-small.webp` for thumbnails. Keep the recipe id stable when changing its display title.

`shopFilters.js` uses the starting price for sorting and filtering. Test category changes and searches such as `તેલ 500 ml`, `500ml tel` and `घी`.

## Checks

Run these from the repository root.

- `node --test mobile/tests/*.test.cjs` checks home visibility, prices, reviews, recipe assets, FAQ handling, account and checkout behavior and the export postprocessor on Node 24.
- `npm run mobile:export:web` bundles the app with the checked-in farm and pantry WebPs and adds responsive preload hints and SEO tags.
- Review the header and hero at 390, 679, 680, 1079, 1080 and 1440 px in light and dark mode. Check that no playback buttons, pagination dots or navigation arrows appear under the banner, products or reviews. Open a recipe, close it with Escape and follow its shop link. Switch between two pack sizes and check their individual bag counts. Test swipe, keyboard navigation, reduced motion, slow connections and the retry action.
