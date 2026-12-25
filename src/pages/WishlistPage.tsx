import { Link } from 'react-router-dom';
import { Heart, Trash2 } from 'lucide-react';
import { useStore } from '../contexts/StoreContext';
import { INSTAGRAM_PROFILE_URL } from '../components/InstagramInquiryLink';

export function WishlistPage() {
  const { wishlist, toggleWishlist } = useStore();

  return (
    <div className="min-h-[70vh] bg-[#FAF7F2]">
      <div className="bg-[#F4EFE7] border-b border-[#E6DDD0]">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-12 lg:py-16">
          <p className="text-[10px] uppercase tracking-[0.26em] text-[#8A7152]">Saved Treasures</p>
          <h1 className="font-serif text-4xl sm:text-5xl text-[#252525] mt-2">Your Wishlist</h1>
          <p className="text-sm text-[#5C564E] mt-2">
            {wishlist.length} saved piece{wishlist.length === 1 ? '' : 's'}
          </p>
        </div>
      </div>

      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-12">
        {wishlist.length === 0 ? (
          <div className="bg-white border border-[#ECE4D8] py-20 px-6 text-center max-w-xl mx-auto">
            <Heart className="w-10 h-10 text-[#D8C5A5] stroke-[1.2] mx-auto mb-4" />
            <h2 className="font-serif text-3xl text-[#252525]">Nothing saved yet</h2>
            <p className="text-sm text-[#5C564E] mt-2">
              Tap the heart icon on any piece to save it here for later.
            </p>
            <Link
              to="/shop"
              className="inline-block mt-7 px-8 py-3.5 bg-[#252525] text-[#F4EFE7] text-[11px] uppercase tracking-[0.22em] hover:bg-[#A58B68] transition-colors"
            >
              Explore Collection
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {wishlist.map((item) => {
              const p = item.products;
              return (
                <div
                  key={item.id}
                  className="bg-white border border-[#EAE2D6] flex flex-col overflow-hidden"
                >
                  <Link
                    to={`/product/${p.slug}`}
                    className="relative aspect-[3/4] bg-[#F4EFE7] overflow-hidden"
                  >
                    <img
                      src={p.images?.[0] || '/images/cat-necklaces.webp'}
                      alt={p.name}
                      className="w-full h-full object-cover hover:scale-[1.04] transition-transform duration-700"
                    />
                  </Link>
                  <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.18em] text-[#A58B68]">
                        {p.brands?.name || p.categories?.name || 'Hayaas'}
                      </p>
                      <Link
                        to={`/product/${p.slug}`}
                        className="font-serif text-xl text-[#252525] hover:text-[#A58B68] mt-1 block leading-snug"
                      >
                        {p.name}
                      </Link>
                    </div>
                    <div className="flex flex-col gap-2">
                      <a
                        href={INSTAGRAM_PROFILE_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 min-h-10 px-2 py-2.5 bg-[#252525] text-[#F4EFE7] text-[10px] uppercase tracking-[0.12em] hover:bg-[#A58B68] transition-colors inline-flex items-center justify-center text-center"
                      >
                        Contact Us on Instagram
                      </a>
                      <button
                        onClick={() => toggleWishlist(p.id)}
                        aria-label="Remove from wishlist"
                        className="w-9 h-9 self-end border border-[#E2D7C5] flex items-center justify-center text-[#8A7152] hover:text-[#8B3A3A] hover:border-[#E0BDBD] transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
