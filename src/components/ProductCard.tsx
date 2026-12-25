import { Link } from 'react-router-dom';
import { Heart, Instagram } from 'lucide-react';
import { useStore } from '../contexts/StoreContext';
import { INSTAGRAM_PROFILE_URL } from './InstagramInquiryLink';
import type { Product } from '../types';

export function ProductCard({ product }: { product: Product }) {
  const { toggleWishlist, isWishlisted } = useStore();
  const wishlisted = isWishlisted(product.id);
  const primaryImage = product.images?.[0] || '/images/cat-necklaces.webp';
  const secondaryImage = product.images?.[1];
  const isOutOfStock = Number(product.stock) <= 0;
  const handleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    await toggleWishlist(product.id);
  };

  return (
    <article className="group flex flex-col bg-white border border-[#EEE7DC] hover:border-[#D8C5A5] transition-all duration-300">
      <div className="relative aspect-[3/4] overflow-hidden bg-[#F4EFE7]">
        <Link to={`/product/${product.slug}`} className="block w-full h-full">
          <img
            src={primaryImage}
            onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = '/images/image-placeholder.webp'; }}
            alt={product.name}
            loading="lazy"
            className={`w-full h-full object-cover transition-all duration-700 ${
              secondaryImage ? 'group-hover:opacity-0' : 'group-hover:scale-[1.04]'
            }`}
          />
          {secondaryImage && (
            <img
              src={secondaryImage}
              onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = '/images/image-placeholder.webp'; }}
              alt={`${product.name} alternate view`}
              loading="lazy"
              className="absolute inset-0 w-full h-full object-cover opacity-0 group-hover:opacity-100 group-hover:scale-[1.03] transition-all duration-700"
            />
          )}
        </Link>

        {/* Minimal Editorial Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 pointer-events-none">
          {isOutOfStock ? (
            <span className="bg-[#252525]/90 text-[#F4EFE7] text-[9px] uppercase tracking-[0.18em] px-2.5 py-1">
              Sold Out
            </span>
          ) : (
            <>
              {product.is_new && (
                <span className="bg-white/95 text-[#252525] border border-[#E6DDD0] text-[9px] uppercase tracking-[0.18em] px-2.5 py-1">
                  New
                </span>
              )}
              {!product.is_new && product.is_bestseller && (
                <span className="bg-[#F4EFE7]/95 text-[#6B5438] text-[9px] uppercase tracking-[0.18em] px-2.5 py-1">
                  Curated Pick
                </span>
              )}
            </>
          )}
        </div>

        {/* Wishlist toggle */}
        <button
          onClick={handleWishlist}
          aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          className={`absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center transition-all duration-200 ${
            wishlisted
              ? 'bg-[#252525] text-[#D8C5A5]'
              : 'bg-white/90 text-[#252525] hover:bg-white hover:text-[#A58B68]'
          }`}
        >
          <Heart className={`w-3.5 h-3.5 stroke-[1.6] ${wishlisted ? 'fill-[#D8C5A5]' : ''}`} />
        </button>

      </div>

      {/* Content */}
      <div className="p-3.5 sm:p-4 flex flex-col flex-1 justify-between gap-2.5">
        <div>
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="text-[10px] uppercase tracking-[0.18em] text-[#A58B68] truncate">
              {product.brands?.name || product.categories?.name || 'Hayaas Curated'}
            </span>
            <span className={`text-[10px] shrink-0 ${isOutOfStock ? 'text-[#8B3A3A]' : 'text-[#6A7B6D]'}`}>
              {isOutOfStock ? 'Out of stock' : 'In stock'}
            </span>
          </div>
          <Link
            to={`/product/${product.slug}`}
            className="block font-serif text-[18px] sm:text-[19px] leading-snug text-[#252525] group-hover:text-[#8A7152] transition-colors line-clamp-2"
          >
            {product.name}
          </Link>
        </div>

        <div className="pt-1 space-y-2.5">
          <p className="text-xs text-[#5C564E] leading-relaxed">
            Interested in this item? For prices and orders, please contact us on Instagram.
          </p>
          <a
            href={INSTAGRAM_PROFILE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full min-h-10 px-3 py-2 border border-[#252525] text-[#252525] text-[10px] uppercase tracking-[0.12em] hover:bg-[#252525] hover:text-white transition-colors inline-flex items-center justify-center gap-2 text-center"
          >
            <Instagram className="w-3.5 h-3.5 shrink-0" />
            Contact Us on Instagram
          </a>
        </div>
      </div>
    </article>
  );
}
