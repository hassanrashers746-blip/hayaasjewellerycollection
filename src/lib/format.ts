export function formatPKR(amount: number | string | null | undefined): string {
  const num = Number(amount || 0);
  return `Rs. ${num.toLocaleString('en-PK', { maximumFractionDigits: 0 })}`;
}

export function formatDate(dateStr?: string | null): string {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-PK', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export const ORDER_STATUS_META: Record<string, { label: string; color: string; step: number }> = {
  pending: { label: 'Order Placed', color: 'bg-[#F4EFE7] text-[#8A7152] border-[#D8C5A5]', step: 0 },
  confirmed: { label: 'Confirmed', color: 'bg-[#EFE9DC] text-[#6B5438] border-[#D8C5A5]', step: 1 },
  processing: { label: 'Preparing Parcel', color: 'bg-[#E9E4D8] text-[#4E4030] border-[#C9B796]', step: 2 },
  shipped: { label: 'Dispatched', color: 'bg-[#E4ECE8] text-[#2F5A45] border-[#BBD1C5]', step: 3 },
  delivered: { label: 'Delivered', color: 'bg-[#252525] text-[#F4EFE7] border-[#252525]', step: 4 },
  cancelled: { label: 'Cancelled', color: 'bg-[#F6EAEA] text-[#8B3A3A] border-[#E0BDBD]', step: -1 },
};

export const PAYMENT_METHOD_LABEL: Record<string, string> = {
  cod: 'Cash on Delivery (COD)',
  bank_transfer: 'Direct Bank Transfer',
  card_pending: 'Online Card / Wallet',
};

export const PAKISTAN_PROVINCES = [
  'Punjab',
  'Sindh',
  'Islamabad Capital Territory',
  'Khyber Pakhtunkhwa',
  'Balochistan',
  'Azad Jammu & Kashmir',
  'Gilgit-Baltistan',
];

export const PAKISTAN_MAJOR_CITIES = [
  'Karachi',
  'Lahore',
  'Islamabad',
  'Rawalpindi',
  'Faisalabad',
  'Multan',
  'Peshawar',
  'Quetta',
  'Sialkot',
  'Gujranwala',
  'Hyderabad',
  'Abbottabad',
  'Bahawalpur',
  'Sargodha',
  'Other',
];

export const AVAILABLE_STUDIO_IMAGES = [
  '/images/cat-necklaces.webp',
  '/images/cat-earrings.webp',
  '/images/cat-bracelets.webp',
  '/images/cat-rings.webp',
  '/images/cat-accessories.webp',
  '/images/prod-herringbone-necklace.webp',
  '/images/prod-coin-necklace.webp',
  '/images/prod-pearl-choker.webp',
  '/images/prod-teardrop-earrings.webp',
  '/images/prod-pearl-drops.webp',
  '/images/prod-tennis-bracelet.webp',
  '/images/prod-molten-cuff.webp',
  '/images/prod-link-bracelet.webp',
  '/images/prod-solitaire-ring.webp',
  '/images/prod-croissant-ring.webp',
  '/images/prod-hair-claw.webp',
  '/images/prod-jewellery-box.webp',
  '/images/brand-story.webp',
];

export function buildWhatsAppLink(phone: string, message: string): string {
  const digits = (phone || '923222295508').replace(/\D/g, '');
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}
