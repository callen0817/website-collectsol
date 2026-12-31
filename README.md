# SŌL — Motion-Graphics Apparel & 3D Oculus Art Gallery (`collectsol.com`)

Minimalist white-gallery motion-graphics web experience for **SŌL**.

## Features
- **Interactive Editorial Lookbook**: Full-bleed monochrome lookbook plates with clickable hotspots directly on models.
- **Headless Shopify Checkout**: Inspect multi-angle crops, construction details, and select sizes right on `collectsol.com`—then jump straight to encrypted Shopify Checkout (`shop.collectsol.com`) without exposing the default Shopify storefront.
- **3D Oculus Art Gallery**: Real-time Three.js architectural walkthrough inspired by the Westfield World Trade Center Oculus—featuring curved white structural ribs, central skylight, mezzanine balconies, wall-mounted SŌL art installations, and monumental 3D sculptures with guided tour & `WASD` free-roam controls.

## Local Development
```bash
npm install
npm run dev
```

## Connecting Live Shopify Checkout
1. Copy `.env.example` to `.env` and add your Shopify Storefront Access Token:
   ```env
   VITE_SHOPIFY_STOREFRONT_DOMAIN=shop.collectsol.com
   VITE_SHOPIFY_STOREFRONT_TOKEN=your_public_storefront_token
   ```
2. Replace the `shopifyVariantId` entries in `src/data/products.ts` with your real Shopify ProductVariant IDs.

## Swapping in Custom Art & Blender `.glb` Sculptures
- Place PNG/JPG prints in `public/art/` and reference them in `src/data/artworks.ts`.
- Place Blender-exported `.glb` sculptures in `public/models/` and wire them into `src/components/OculusGallery.tsx`.
