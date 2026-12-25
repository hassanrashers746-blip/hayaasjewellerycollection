import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Heart,
  Truck,
  ShieldCheck,
  RefreshCw,
  ChevronDown,
  MessageCircle,
} from 'lucide-react';
import { apiFetch } from '../lib/api';
import { useStore } from '../contexts/StoreContext';
import { buildWhatsAppLink } from '../lib/format';
import { ProductCard } from '../components/ProductCard';
import { InstagramInquiryLink } from '../components/InstagramInquiryLink';
import type { Product } from '../types';
import { FALLBACK_PRODUCTS } from '../lib/catalogFallback';

function isProduct(value: unknown): value is Product {
  if (!value || typeof value !== 'object') return false;
  const product = value as Partial<Product>;
  return (
    typeof product.id === 'number' &&
    typeof product.slug === 'string' &&
    typeof product.name === 'string'
  );
}

export function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { toggleWishlist, isWishlisted, shippingConfig, brandContact } = useStore();
  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedImg, setSelectedImg] = useState(0);
  const [openAccordion, setOpenAccordion] = useState<string>('details');

  useEffect(() => {
    if (!slug) return;
    let active = true;
    setLoading(true);
    setError('');
    setSelectedImg(0);
    const loadProduct = async () => {
      try {
        const response = await apiFetch<unknown>(
          `/api/catalog?resource=products&slug=${encodeURIComponent(slug)}`
        );
        const prod = isProduct(response)
          ? response
          : FALLBACK_PRODUCTS.find((item) => item.slug === slug);
        if (!prod) throw new Error('Product not found');
        if (!active) return;
        setProduct(prod);
        try {
          const catSlug = prod.categories?.slug;
          const rel = await apiFetch<Product[]>(
            `/api/catalog?resource=products${catSlug ? `&category=${catSlug}` : ''}`
          );
          if (active) setRelated(rel.filter((r) => r.id !== prod.id).slice(0, 4));
        } catch {
          if (active) setRelated(FALLBACK_PRODUCTS.filter((item) => item.slug !== prod.slug).slice(0, 4));
        }
      } catch (err) {
        if (!active) return;
        const fallback = FALLBACK_PRODUCTS.find((item) => item.slug === slug);
        if (fallback) {
          setProduct(fallback);
          setRelated(FALLBACK_PRODUCTS.filter((item) => item.id !== fallback.id).slice(0, 4));
        } else {
          setError((err as Error).message || 'Product not found');
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    loadProduct();
    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="max-w-[1440px] mx-auto px-6 lg:px-12 py-16 grid grid-cols-1 lg:grid-cols-2 gap-12">
        <div className="aspect-[3/4] bg-[#F4EFE7] animate-pulse" />
        <div className="space-y-4 pt-4">
          <div className="h-4 w-32 bg-[#F4EFE7] animate-pulse" />
          <div className="h-12 w-3/4 bg-[#F4EFE7] animate-pulse" />
          <div className="h-24 w-full bg-[#F4EFE7] animate-pulse mt-6" />
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center px-6 text-center">
        <h1 className="font-serif text-4xl text-[#252525]">Piece Not Found</h1>
        <p className="text-sm text-[#5C564E] mt-2">{error || 'This item may have been archived.'}</p>
        <Link
          to="/shop"
          className="mt-7 px-8 py-3 bg-[#252525] text-[#F4EFE7] text-[11px] uppercase tracking-[0.2em]"
        >
          Browse Collection
        </Link>
      </div>
    );
  }

  const images =
    Array.isArray(product.images) && product.images.length > 0
      ? product.images
      : ['/images/cat-necklaces.webp'];
  const wishlisted = isWishlisted(product.id);
  const outOfStock = Number(product.stock) <= 0;
  const waMessage = `Assalam-o-Alaikum Hayaas! I'm interested in "${product.name}" (SKU: ${product.sku || 'N/A'}). Could you share more details?`;

  const accordions = [
    {
      id: 'details',
      title: 'Materials & Specifications',
      content: (
        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-y-3 gap-x-6 text-sm">
          <div>
            <dt className="text-[10px] uppercase tracking-[0.18em] text-[#8A7152]">Material</dt>
            <dd className="text-[#252525] mt-0.5">{product.material || 'Premium fashion alloy'}</dd>
          </div>
          <div>
            <dt className="text-[10px] uppercase tracking-[0.18em] text-[#8A7152]">Finish / Plating</dt>
            <dd className="text-[#252525] mt-0.5">{product.plating || 'Champagne Gold Plated'}</dd>
          </div>
          {product.dimensions && (
            <div>
              <dt className="text-[10px] uppercase tracking-[0.18em] text-[#8A7152]">Dimensions</dt>
              <dd className="text-[#252525] mt-0.5">{product.dimensions}</dd>
            </div>
          )}
          <div>
            <dt className="text-[10px] uppercase tracking-[0.18em] text-[#8A7152]">SKU</dt>
            <dd className="text-[#252525] mt-0.5">{product.sku || `HY-${product.id}`}</dd>
          </div>
        </dl>
      ),
    },
    {
      id: 'care',
      title: 'Jewellery Care Guide',
      content: (
        <p className="text-sm text-[#5C564E] leading-relaxed">
          {product.care_instructions ||
            'To preserve the warm champagne gold lustre, apply perfume and skincare before wearing. Gently wipe with a soft dry cloth after each wear and store individually in your Hayaas pouch away from humidity.'}
        </p>
      ),
    },
    {
      id: 'shipping',
      title: 'Delivery Across Pakistan',
      content: (
        <div className="space-y-2 text-sm text-[#5C564E]">
          <p>
            • Major cities (Karachi, Lahore, Islamabad, Rawalpindi):{' '}
            <strong className="text-[#252525]">{shippingConfig.estimated_days_major}</strong>
          </p>
          <p>
            • Other cities nationwide:{' '}
            <strong className="text-[#252525]">{shippingConfig.estimated_days_other}</strong>
          </p>
          <p>
            • Contact our Instagram concierge for shipping options and order details.
          </p>
        </div>
      ),
    },
    {
      id: 'returns',
      title: 'Returns & Exchanges',
      content: (
        <p className="text-sm text-[#5C564E] leading-relaxed">
          Unworn pieces in their original Hayaas packaging may be exchanged within 7 days of
          delivery. For hygiene reasons, pierced earrings are eligible for exchange only if damaged
          in transit. Contact our WhatsApp concierge within 48 hours of receiving your parcel.
        </p>
      ),
    },
  ];

  return (
    <div className="bg-[#FAF7F2]">
      {/* Breadcrumb */}
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 pt-6 pb-4">
        <nav className="flex flex-wrap items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-[#8A7152]">
          <Link to="/" className="hover:text-[#252525]">Home</Link>
          <span>/</span>
          <Link to="/shop" className="hover:text-[#252525]">Shop</Link>
          {product.categories && (
            <>
              <span>/</span>
              <Link to={`/shop?category=${product.categories.slug}`} className="hover:text-[#252525]">
                {product.categories.name}
              </Link>
            </>
          )}
          <span>/</span>
          <span className="text-[#252525] truncate max-w-[200px]">{product.name}</span>
        </nav>
      </div>

      {/* Main Split */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-6 lg:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16">
          {/* Gallery */}
          <div className="lg:col-span-7 flex flex-col-reverse sm:flex-row gap-4">
            {images.length > 1 && (
              <div className="flex sm:flex-col gap-3 overflow-x-auto sm:w-22 shrink-0">
                {images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setSelectedImg(i)}
                    className={`w-18 h-24 sm:w-full sm:h-26 shrink-0 border overflow-hidden transition-colors ${
                      selectedImg === i ? 'border-[#252525]' : 'border-[#E6DDD0] opacity-75 hover:opacity-100'
                    }`}
                  >
                    <img src={img} alt={`${product.name} ${i + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
            <div className="flex-1 bg-white border border-[#ECE4D8] overflow-hidden">
              <img
                src={images[selectedImg]}
                alt={product.name}
                className="w-full aspect-[3/4] object-cover"
              />
            </div>
          </div>

          {/* Details */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              {product.brands?.name && (
                <Link
                  to={`/shop?brand=${product.brands.slug}`}
                  className="text-[11px] uppercase tracking-[0.24em] text-[#A58B68] hover:text-[#252525]"
                >
                  {product.brands.name}
                </Link>
              )}
              <h1 className="font-serif text-3xl sm:text-4xl lg:text-[42px] text-[#252525] leading-tight mt-2">
                {product.name}
              </h1>

              <div className="mt-3 flex items-center gap-2 text-xs">
                <span
                  className={`w-2 h-2 rounded-full ${
                    outOfStock ? 'bg-[#8B3A3A]' : product.stock <= 4 ? 'bg-[#C49A45]' : 'bg-[#4B7A5A]'
                  }`}
                />
                <span className="text-[#4E463D]">
                  {outOfStock
                    ? 'Currently Sold Out'
                    : product.stock <= 4
                    ? `Low Stock — Only ${product.stock} left`
                    : `In Stock — Ready to Dispatch (${product.stock} available)`}
                </span>
              </div>
            </div>

            <p className="text-[15px] text-[#5C564E] leading-relaxed border-t border-[#EAE2D6] pt-6">
              {product.description}
            </p>

            {product.brands?.origin_note && (
              <p className="text-[11px] italic text-[#7A7267] bg-[#F4EFE7] border border-[#E6DDD0] px-4 py-2.5">
                {product.brands.origin_note}
              </p>
            )}

            {/* Contact and wishlist actions */}
            <div className="space-y-3 pt-2">
              <div className="flex flex-col sm:flex-row gap-3">
                <InstagramInquiryLink className="flex-1 min-h-12 px-4 py-3 bg-[#252525] text-[#F4EFE7] text-[11px] uppercase tracking-[0.14em] hover:bg-[#A58B68] transition-colors text-center" />
                <button
                  onClick={() => toggleWishlist(product.id)}
                  aria-label="Toggle wishlist"
                  className={`w-full sm:w-12 h-12 border flex items-center justify-center transition-colors ${
                    wishlisted
                      ? 'bg-[#252525] border-[#252525] text-[#D8C5A5]'
                      : 'bg-white border-[#D8C5A5] text-[#252525] hover:border-[#252525]'
                  }`}
                >
                  <Heart className={`w-4 h-4 stroke-[1.5] ${wishlisted ? 'fill-[#D8C5A5]' : ''}`} />
                </button>
              </div>
              <p className="text-sm text-[#5C564E] leading-relaxed">
                Interested in this item? For prices and orders, please contact us on Instagram.
              </p>

              <a
                href={buildWhatsAppLink(brandContact.whatsapp_number, waMessage)}
                target="_blank"
                rel="noreferrer"
                className="w-full py-3 border border-[#D8C5A5] bg-white text-[#252525] text-[11px] uppercase tracking-[0.2em] hover:bg-[#F4EFE7] transition-colors flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-4 h-4 text-[#A58B68] stroke-[1.5]" />
                Inquire via WhatsApp
              </a>
            </div>

            {/* Trust strip */}
            <div className="grid grid-cols-3 gap-3 py-5 border-y border-[#E6DDD0] text-center">
              <div className="flex flex-col items-center gap-1.5">
                <Truck className="w-4 h-4 text-[#A58B68] stroke-[1.5]" />
                <span className="text-[10px] uppercase tracking-[0.14em] text-[#4E463D]">
                  Nationwide Delivery
                </span>
              </div>
              <div className="flex flex-col items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#A58B68] stroke-[1.5]" />
                <span className="text-[10px] uppercase tracking-[0.14em] text-[#4E463D]">
                  COD &amp; Bank Transfer
                </span>
              </div>
              <div className="flex flex-col items-center gap-1.5">
                <RefreshCw className="w-4 h-4 text-[#A58B68] stroke-[1.5]" />
                <span className="text-[10px] uppercase tracking-[0.14em] text-[#4E463D]">
                  7-Day Exchange
                </span>
              </div>
            </div>

            {/* Accordions */}
            <div className="divide-y divide-[#E6DDD0]">
              {accordions.map((acc) => {
                const isOpen = openAccordion === acc.id;
                return (
                  <div key={acc.id} className="py-4">
                    <button
                      onClick={() => setOpenAccordion(isOpen ? '' : acc.id)}
                      className="w-full flex items-center justify-between text-left"
                    >
                      <span className="text-[11px] uppercase tracking-[0.2em] text-[#252525] font-medium">
                        {acc.title}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-[#8A7152] transition-transform ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && <div className="pt-3.5">{acc.content}</div>}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Related Pieces */}
      {related.length > 0 && (
        <section className="py-16 lg:py-22 bg-white border-t border-[#ECE4D8] mt-12">
          <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
            <div className="text-center mb-12">
              <p className="text-[10px] uppercase tracking-[0.26em] text-[#A58B68]">Complete The Look</p>
              <h2 className="font-serif text-3xl sm:text-4xl text-[#252525] mt-2">
                You May Also Adore
              </h2>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
