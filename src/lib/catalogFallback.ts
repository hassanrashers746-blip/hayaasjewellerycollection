import type { Brand, Category, Product } from '../types';

export const FALLBACK_CATEGORIES: Category[] = [
  { id: 1, name: 'Necklaces', slug: 'necklaces', description: 'Delicate chains and luminous pearl silhouettes.', image_url: '/images/cat-necklaces.webp', sort_order: 1 },
  { id: 2, name: 'Earrings', slug: 'earrings', description: 'Sculpted hoops, studs, and baroque pearl drops.', image_url: '/images/cat-earrings.webp', sort_order: 2 },
  { id: 3, name: 'Bracelets', slug: 'bracelets', description: 'Polished cuffs and refined chain bracelets.', image_url: '/images/cat-bracelets.webp', sort_order: 3 },
  { id: 4, name: 'Rings', slug: 'rings', description: 'Stackable bands and modern solitaire statements.', image_url: '/images/cat-rings.webp', sort_order: 4 },
  { id: 5, name: 'Accessories', slug: 'accessories', description: 'Elevated hair accessories and travel keepsakes.', image_url: '/images/cat-accessories.webp', sort_order: 5 },
];

export const FALLBACK_BRANDS: Brand[] = [
  { id: 1, name: 'Hayaas Signature', slug: 'hayaas-signature', description: 'Our house curation of everyday luxury essentials.', image_url: '/images/brand-story.webp', sort_order: 1 },
  { id: 2, name: 'Zara Edit', slug: 'zara', description: 'Architectural gold forms and contemporary accents.', image_url: '/images/cat-bracelets.webp', sort_order: 2 },
  { id: 3, name: 'H&M Edit', slug: 'hm', description: 'Minimalist fashion jewellery for effortless styling.', image_url: '/images/cat-earrings.webp', sort_order: 3 },
  { id: 4, name: 'Mango Edit', slug: 'mango', description: 'Warm tones, pearl textures, and feminine detailing.', image_url: '/images/cat-necklaces.webp', sort_order: 4 },
];

function product(
  id: number,
  name: string,
  slug: string,
  categoryId: number,
  brandId: number,
  price: number,
  stock: number,
  images: string[],
  featured = false,
  isNew = false,
  compareAtPrice?: number
): Product {
  return {
    id,
    name,
    slug,
    category_id: categoryId,
    brand_id: brandId,
    price,
    compare_at_price: compareAtPrice,
    stock,
    images,
    is_featured: featured,
    is_new: isNew,
    is_bestseller: featured,
    is_active: true,
    categories: { id: categoryId, name: FALLBACK_CATEGORIES[categoryId - 1].name, slug: FALLBACK_CATEGORIES[categoryId - 1].slug },
    brands: { id: brandId, name: FALLBACK_BRANDS[brandId - 1].name, slug: FALLBACK_BRANDS[brandId - 1].slug },
  };
}

export const FALLBACK_PRODUCTS: Product[] = [
  product(1, 'Aurelia Flat Herringbone Chain', 'aurelia-flat-herringbone-chain', 1, 2, 3450, 9, ['/images/prod-herringbone-necklace.webp', '/images/ig-lifestyle-2.webp'], true, false, 3900),
  product(2, 'Solstice Medallion Coin Pendant', 'solstice-medallion-coin-pendant', 1, 1, 2950, 18, ['/images/prod-coin-necklace.webp', '/images/brand-story.webp'], true, false),
  product(3, 'Sereia Pearl Choker Necklace', 'sereia-pearl-choker-necklace', 1, 4, 4200, 5, ['/images/prod-pearl-choker.webp'], false, true),
  product(4, 'Lumiere Baroque Pearl Drops', 'lumiere-baroque-pearl-drops', 2, 4, 2850, 12, ['/images/prod-pearl-drops.webp', '/images/cat-earrings.webp'], true, true, 3300),
  product(5, 'Sculpted Teardrop Gold Studs', 'sculpted-teardrop-gold-studs', 2, 2, 2450, 20, ['/images/prod-teardrop-earrings.webp', '/images/hero-editorial.webp'], true, false),
  product(6, 'Etoile CZ Tennis Bracelet', 'etoile-cz-tennis-bracelet', 3, 1, 4650, 7, ['/images/prod-tennis-bracelet.webp', '/images/ig-lifestyle-1.webp'], true, true, 5200),
  product(7, 'Atelier Molten Open Cuff', 'atelier-molten-open-cuff', 3, 2, 3250, 11, ['/images/prod-molten-cuff.webp', '/images/cat-bracelets.webp'], true, false),
  product(8, 'Double-Link Chain Bracelet', 'double-link-chain-bracelet', 3, 3, 2150, 16, ['/images/prod-link-bracelet.webp', '/images/cat-bracelets.webp'], false, false),
  product(9, 'Noor Emerald-Cut Solitaire Ring', 'noor-emerald-cut-solitaire-ring', 4, 1, 2650, 9, ['/images/prod-solitaire-ring.webp', '/images/cat-rings.webp'], true, true, 3100),
  product(10, 'Brioche Croissant Dome Ring', 'brioche-croissant-dome-ring', 4, 3, 1950, 15, ['/images/prod-croissant-ring.webp', '/images/ig-lifestyle-1.webp'], false, false),
  product(11, 'Tortoise & Gold Hair Claw Set', 'tortoise-gold-hair-claw-set', 5, 2, 1850, 22, ['/images/prod-hair-claw.webp', '/images/cat-accessories.webp'], false, true),
  product(12, 'Sand Suede Travel Jewellery Box', 'sand-suede-travel-jewellery-box', 5, 1, 3600, 8, ['/images/prod-jewellery-box.webp', '/images/brand-story.webp'], false, false, 4200),
];
