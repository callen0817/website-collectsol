/**
 * SŌL Headless Shopify Checkout Bridge
 *
 * Connects directly to Shopify Checkout (https://shop.collectsol.com) WITHOUT
 * redirecting customers to browse the Shopify storefront theme.
 *
 * Supports two live modes:
 * 1. Shopify Storefront GraphQL API (`cartCreate` -> direct `checkoutUrl`)
 *    Set VITE_SHOPIFY_STOREFRONT_DOMAIN=shop.collectsol.com
 *    Set VITE_SHOPIFY_STOREFRONT_TOKEN=<public_storefront_access_token>
 * 2. Shopify Cart Permalink (`https://shop.collectsol.com/cart/{variantId}:{qty}`)
 *    Works immediately as soon as real numeric Shopify variant IDs are set in src/data/products.ts.
 */

export interface CheckoutLineItem {
  variantId: string;
  quantity: number;
  productName: string;
  size: string;
  price: number;
}

export interface CheckoutResult {
  mode: 'storefront_api' | 'cart_permalink' | 'demo_bridge';
  checkoutUrl: string;
  message: string;
}

const SHOPIFY_DOMAIN =
  (import.meta.env.VITE_SHOPIFY_STOREFRONT_DOMAIN as string | undefined) ||
  'shop.collectsol.com';

const STOREFRONT_TOKEN =
  (import.meta.env.VITE_SHOPIFY_STOREFRONT_TOKEN as string | undefined) || '';

const STOREFRONT_API_VERSION = '2025-01';

function isDemoVariant(variantId: string): boolean {
  return variantId.startsWith('DEMO_');
}

function toMerchandiseGid(variantId: string): string {
  if (variantId.startsWith('gid://shopify/ProductVariant/')) {
    return variantId;
  }
  return `gid://shopify/ProductVariant/${variantId}`;
}

export async function createDirectShopifyCheckout(
  items: CheckoutLineItem[]
): Promise<CheckoutResult> {
  if (items.length === 0) {
    throw new Error('Bag is empty.');
  }

  const hasDemoVariants = items.some((item) => isDemoVariant(item.variantId));

  // Mode 1: Full Headless Storefront API (live token + real variant IDs)
  if (STOREFRONT_TOKEN && !hasDemoVariants) {
    const mutation = `
      mutation cartCreate($input: CartInput!) {
        cartCreate(input: $input) {
          cart {
            id
            checkoutUrl
          }
          userErrors {
            field
            message
          }
        }
      }
    `;

    const response = await fetch(
      `https://${SHOPIFY_DOMAIN}/api/${STOREFRONT_API_VERSION}/graphql.json`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Shopify-Storefront-Access-Token': STOREFRONT_TOKEN,
        },
        body: JSON.stringify({
          query: mutation,
          variables: {
            input: {
              lines: items.map((item) => ({
                merchandiseId: toMerchandiseGid(item.variantId),
                quantity: item.quantity,
              })),
            },
          },
        }),
      }
    );

    if (response.ok) {
      const json = await response.json();
      const checkoutUrl = json?.data?.cartCreate?.cart?.checkoutUrl as string | undefined;
      if (checkoutUrl) {
        return {
          mode: 'storefront_api',
          checkoutUrl,
          message: 'Connected directly to SŌL Shopify Checkout via Storefront API.',
        };
      }
    }
  }

  // Mode 2: Direct Shopify Cart Permalink (real numeric variant IDs, skips Shopify storefront)
  if (!hasDemoVariants) {
    const pairs = items
      .map((item) => {
        const numericId = item.variantId.replace('gid://shopify/ProductVariant/', '');
        return `${numericId}:${item.quantity}`;
      })
      .join(',');

    return {
      mode: 'cart_permalink',
      checkoutUrl: `https://${SHOPIFY_DOMAIN}/cart/${pairs}`,
      message: 'Redirecting directly to SŌL Shopify Checkout.',
    };
  }

  // Mode 3: Interactive Preview Bridge (until live Shopify variant IDs + Storefront token are pasted in .env)
  const demoPairs = items.map((item) => `${item.variantId}:${item.quantity}`).join(',');
  return {
    mode: 'demo_bridge',
    checkoutUrl: `https://${SHOPIFY_DOMAIN}/cart/${demoPairs}`,
    message:
      'Headless Shopify Checkout payload ready. Add your live Storefront API token in .env and map Shopify Variant IDs in src/data/products.ts to open live checkout directly.',
  };
}
