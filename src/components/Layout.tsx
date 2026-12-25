import { ReactNode, useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Search,
  Heart,
  ShoppingBag,
  User,
  Menu,
  X,
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  MessageCircle,
  Instagram,
  CheckCircle2,
  AlertCircle,
  Info,
  ShieldCheck,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useStore } from '../contexts/StoreContext';
import { useAuth } from '../contexts/AuthContext';
import { buildWhatsAppLink } from '../lib/format';
import { apiFetch } from '../lib/api';
import type { Product } from '../types';
import { INSTAGRAM_HANDLE, INSTAGRAM_PROFILE_URL } from './InstagramInquiryLink';

export function Layout({ children }: { children: ReactNode }) {
  const {
    cart,
    cartCount,
    wishlist,
    shippingConfig,
    brandContact,
    cartOpen,
    searchOpen,
    setCartOpen,
    setSearchOpen,
    updateCartQty,
    removeCartItem,
    toasts,
    dismissToast,
  } = useStore();
  const { user, isAdmin } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Product[]>([]);
  const [searching, setSearching] = useState(false);

  const isAdminRoute = location.pathname.startsWith('/admin');

  useEffect(() => {
    setMobileMenuOpen(false);
    setSearchOpen(false);
    window.scrollTo({ top: 0 });
  }, [location.pathname, location.search, setSearchOpen]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!searchOpen) return;
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await apiFetch<Product[]>(
          `/api/catalog?resource=products&search=${encodeURIComponent(searchQuery.trim())}`
        );
        setSearchResults(res.slice(0, 6));
      } catch {
        setSearchResults([]);
      } finally {
        setSearching(false);
      }
    }, 260);
    return () => clearTimeout(timer);
  }, [searchQuery, searchOpen]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setSearchOpen(false);
    navigate(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
  };

  const navLinks = [
    { label: 'Home', to: '/' },
    { label: 'Shop All', to: '/shop' },
    { label: 'Collections', to: '/shop?view=collections' },
    { label: 'Brands', to: '/shop?view=brands' },
    { label: 'About Us', to: '/about' },
    { label: 'Contact', to: '/contact' },
  ];

  const whatsappUrl = buildWhatsAppLink(
    brandContact.whatsapp_number,
    'Assalam-o-Alaikum Hayaas Jewellery Collection! I would love assistance with your jewellery pieces.'
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2] text-[#252525]">
      {/* Announcement Bar */}
      {!isAdminRoute && (
        <div className="bg-[#252525] text-[#F4EFE7] text-[11px] tracking-[0.18em] uppercase py-2.5 px-4 text-center">
          <div className="max-w-7xl mx-auto flex items-center justify-center gap-3">
            <span>{shippingConfig.announcement}</span>
            <span className="hidden sm:inline text-[#D8C5A5]">•</span>
            <span className="hidden sm:inline text-[#D8C5A5]">
              Complimentary shipping available across Pakistan
            </span>
          </div>
        </div>
      )}

      {/* Main Navigation Header */}
      <header
        className={`sticky top-0 z-40 transition-all duration-300 border-b ${
          scrolled
            ? 'bg-white/95 backdrop-blur-md border-[#E6DDD0] shadow-[0_2px_20px_rgba(37,37,37,0.04)]'
            : 'bg-white border-[#ECE4D8]'
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 h-[74px] flex items-center justify-between gap-4">
          {/* Mobile menu trigger */}
          <div className="flex items-center lg:hidden gap-2">
            <button
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
              className="p-2 -ml-2 text-[#252525] hover:text-[#A58B68] transition-colors"
            >
              <Menu className="w-5 h-5 stroke-[1.5]" />
            </button>
            <button
              onClick={() => setSearchOpen(true)}
              aria-label="Search"
              className="p-2 text-[#252525] hover:text-[#A58B68] transition-colors"
            >
              <Search className="w-4.5 h-4.5 stroke-[1.5]" />
            </button>
          </div>

          {/* Left Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-7 text-[11px] uppercase tracking-[0.18em] text-[#3B3833]">
            {navLinks.slice(0, 4).map((link) => {
              const active =
                link.to === '/'
                  ? location.pathname === '/'
                  : location.pathname === link.to.split('?')[0] &&
                    !location.search.includes('view=');
              return (
                <Link
                  key={link.label}
                  to={link.to}
                  className={`luxury-link py-1 transition-colors ${
                    active ? 'text-[#A58B68]' : 'hover:text-[#A58B68]'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Centered Brand Wordmark */}
          <Link
            to="/"
            className="flex flex-col items-center justify-center shrink-0 group text-center"
          >
            <span className="font-serif text-[26px] sm:text-[30px] font-medium tracking-[0.16em] text-[#252525] leading-none">
              HAYAAS
            </span>
            <span className="text-[9px] uppercase tracking-[0.3em] text-[#A58B68] mt-1 font-medium">
              Jewellery Collection
            </span>
          </Link>

          {/* Right Desktop Navigation + Icons */}
          <div className="flex items-center gap-5 lg:gap-7">
            <nav className="hidden lg:flex items-center gap-7 text-[11px] uppercase tracking-[0.18em] text-[#3B3833]">
              {navLinks.slice(4).map((link) => (
                <Link
                  key={link.label}
                  to={link.to}
                  className={`luxury-link py-1 transition-colors ${
                    location.pathname === link.to ? 'text-[#A58B68]' : 'hover:text-[#A58B68]'
                  }`}
                >
                  {link.label}
                </Link>
              ))}
              {isAdmin && (
                <Link
                  to="/admin"
                  className="inline-flex items-center gap-1.5 text-[#A58B68] hover:text-[#252525] transition-colors font-medium"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Admin
                </Link>
              )}
            </nav>

            <div className="flex items-center gap-1 sm:gap-2.5">
              <a
                href={INSTAGRAM_PROFILE_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Instagram ${INSTAGRAM_HANDLE}`}
                className="p-2 text-[#252525] hover:text-[#A58B68] transition-colors"
              >
                <Instagram className="w-[18px] h-[18px] stroke-[1.5]" />
              </a>
              <button
                onClick={() => setSearchOpen(true)}
                aria-label="Search collection"
                className="hidden lg:inline-flex p-2 text-[#252525] hover:text-[#A58B68] transition-colors"
              >
                <Search className="w-[18px] h-[18px] stroke-[1.5]" />
              </button>

              <Link
                to={user ? '/account' : '/login'}
                aria-label={user ? 'My account' : 'Sign in'}
                className="hidden sm:inline-flex p-2 text-[#252525] hover:text-[#A58B68] transition-colors"
              >
                <User className="w-[18px] h-[18px] stroke-[1.5]" />
              </Link>

              <Link
                to="/wishlist"
                aria-label="Wishlist"
                className="hidden sm:inline-flex relative p-2 text-[#252525] hover:text-[#A58B68] transition-colors"
              >
                <Heart className="w-[18px] h-[18px] stroke-[1.5]" />
                {wishlist.length > 0 && (
                  <span className="absolute top-1 right-0.5 min-w-[16px] h-[16px] px-1 rounded-full bg-[#A58B68] text-white text-[9px] font-medium flex items-center justify-center">
                    {wishlist.length}
                  </span>
                )}
              </Link>

              <button
                onClick={() => setCartOpen(true)}
                aria-label="Shopping bag"
                className="hidden sm:inline-flex relative p-2 -mr-2 text-[#252525] hover:text-[#A58B68] transition-colors"
              >
                <ShoppingBag className="w-[18px] h-[18px] stroke-[1.5]" />
                {cartCount > 0 && (
                  <span className="absolute top-1 right-0.5 min-w-[16px] h-[16px] px-1 rounded-full bg-[#252525] text-[#F4EFE7] text-[9px] font-medium flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Footer */}
      {!isAdminRoute && (
        <footer className="bg-[#252525] text-[#F4EFE7] mt-auto">
          <div className="max-w-[1440px] mx-auto px-6 lg:px-12 pt-16 pb-10">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8 pb-14 border-b border-white/10">
              {/* Brand Col */}
              <div className="lg:col-span-4 space-y-5">
                <div>
                  <div className="font-serif text-3xl tracking-[0.18em] text-white leading-none">
                    HAYAAS
                  </div>
                  <div className="text-[10px] uppercase tracking-[0.3em] text-[#D8C5A5] mt-1.5">
                    Style • Elegance • Everyday Luxury
                  </div>
                </div>
                <p className="text-sm text-[#C9C1B5] leading-relaxed max-w-sm">
                  A curated multi-brand fashion jewellery destination bringing refined, internationally
                  inspired pieces to discerning women across Pakistan.
                </p>
                <div className="flex items-center gap-4 pt-1">
                  <a
                    href={INSTAGRAM_PROFILE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Instagram ${INSTAGRAM_HANDLE}`}
                    className="w-9 h-9 border border-white/20 flex items-center justify-center text-[#D8C5A5] hover:border-[#D8C5A5] hover:bg-[#D8C5A5] hover:text-[#252525] transition-all"
                  >
                    <Instagram className="w-4 h-4 stroke-[1.5]" />
                  </a>
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="WhatsApp"
                    className="w-9 h-9 border border-white/20 flex items-center justify-center text-[#D8C5A5] hover:border-[#D8C5A5] hover:bg-[#D8C5A5] hover:text-[#252525] transition-all"
                  >
                    <MessageCircle className="w-4 h-4 stroke-[1.5]" />
                  </a>
                </div>
                <a
                  href={INSTAGRAM_PROFILE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex text-xs text-[#D8C5A5] hover:text-white transition-colors"
                >
                  {INSTAGRAM_HANDLE}
                </a>
              </div>

              {/* Shop Links */}
              <div className="lg:col-span-2 space-y-4">
                <h4 className="text-[11px] uppercase tracking-[0.22em] text-[#D8C5A5] font-sans font-medium">
                  Explore
                </h4>
                <ul className="space-y-2.5 text-sm text-[#D6CFC5]">
                  <li><Link to="/shop" className="hover:text-white transition-colors">Shop All</Link></li>
                  <li><Link to="/shop?category=necklaces" className="hover:text-white transition-colors">Necklaces</Link></li>
                  <li><Link to="/shop?category=earrings" className="hover:text-white transition-colors">Earrings</Link></li>
                  <li><Link to="/shop?category=bracelets" className="hover:text-white transition-colors">Bracelets</Link></li>
                  <li><Link to="/shop?category=rings" className="hover:text-white transition-colors">Rings</Link></li>
                  <li><Link to="/shop?category=accessories" className="hover:text-white transition-colors">Accessories</Link></li>
                </ul>
              </div>

              {/* Customer Care */}
              <div className="lg:col-span-3 space-y-4">
                <h4 className="text-[11px] uppercase tracking-[0.22em] text-[#D8C5A5] font-sans font-medium">
                  Client Care
                </h4>
                <ul className="space-y-2.5 text-sm text-[#D6CFC5]">
                  <li><Link to="/about" className="hover:text-white transition-colors">About Us</Link></li>
                  <li><Link to="/contact" className="hover:text-white transition-colors">Contact Us</Link></li>
                  <li><Link to="/track-order" className="hover:text-white transition-colors">Track Your Order</Link></li>
                  <li><Link to="/faqs" className="hover:text-white transition-colors">FAQs</Link></li>
                  <li><Link to="/shipping-policy" className="hover:text-white transition-colors">Shipping Policy</Link></li>
                  <li><Link to="/returns-policy" className="hover:text-white transition-colors">Return & Exchange Policy</Link></li>
                  <li><Link to="/privacy-policy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
                </ul>
              </div>

              {/* Concierge */}
              <div className="lg:col-span-3 space-y-4">
                <h4 className="text-[11px] uppercase tracking-[0.22em] text-[#D8C5A5] font-sans font-medium">
                  Concierge & Delivery
                </h4>
                <div className="space-y-2.5 text-sm text-[#D6CFC5]">
                  <p>{brandContact.email}</p>
                  <p>{brandContact.phone_display}</p>
                  <p className="text-[#A8A095] text-xs">{brandContact.studio_hours}</p>
                </div>
                <div className="pt-2 space-y-1.5 text-xs text-[#A8A095]">
                  <p className="text-[#D8C5A5] uppercase tracking-[0.16em]">Payment Methods</p>
                  <p>Cash on Delivery (Nationwide) • Direct Bank Transfer</p>
                </div>
              </div>
            </div>

            <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#A8A095]">
              <p>© {new Date().getFullYear()} Hayaas Jewellery Collection. All rights reserved.</p>
              <p className="text-center sm:text-right max-w-md leading-relaxed">
                Curated third-party fashion jewellery independently sourced. Hayaas is not affiliated
                with or officially endorsed by any featured fashion brand.
              </p>
            </div>
          </div>
        </footer>
      )}

      {/* Floating WhatsApp Contact Button */}
      {!isAdminRoute && (
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noreferrer"
          aria-label="Chat on WhatsApp"
          className="fixed bottom-5 right-5 z-30 group flex items-center gap-2.5 bg-[#252525] text-[#F4EFE7] border border-[#D8C5A5]/40 pl-3.5 pr-4 py-3 shadow-[0_8px_30px_rgba(37,37,37,0.22)] hover:bg-[#A58B68] hover:border-[#A58B68] transition-all duration-300"
        >
          <MessageCircle className="w-4 h-4 text-[#D8C5A5] group-hover:text-white transition-colors" />
          <span className="text-[11px] uppercase tracking-[0.18em] hidden sm:inline">WhatsApp</span>
        </a>
      )}

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-[#252525]/45 backdrop-blur-[2px] z-50"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'tween', duration: 0.28 }}
              className="fixed top-0 left-0 bottom-0 w-[85%] max-w-[340px] bg-[#FAF7F2] z-50 flex flex-col shadow-2xl"
            >
              <div className="flex items-center justify-between px-6 h-[74px] border-b border-[#E6DDD0]">
                <div>
                  <div className="font-serif text-2xl tracking-[0.16em]">HAYAAS</div>
                  <div className="text-[8px] uppercase tracking-[0.28em] text-[#A58B68]">
                    Jewellery Collection
                  </div>
                </div>
                <button onClick={() => setMobileMenuOpen(false)} className="p-2 text-[#252525]">
                  <X className="w-5 h-5 stroke-[1.5]" />
                </button>
              </div>
              <nav className="flex-1 overflow-y-auto px-6 py-8 flex flex-col gap-5">
                {navLinks.map((link) => (
                  <Link
                    key={link.label}
                    to={link.to}
                    className="font-serif text-2xl text-[#252525] hover:text-[#A58B68] transition-colors border-b border-[#EAE2D6] pb-3"
                  >
                    {link.label}
                  </Link>
                ))}
                <Link
                  to="/track-order"
                  className="text-xs uppercase tracking-[0.2em] text-[#5C564E] hover:text-[#A58B68] pt-2"
                >
                  Track Your Order
                </Link>
                <Link
                  to="/wishlist"
                  className="text-xs uppercase tracking-[0.2em] text-[#5C564E] hover:text-[#A58B68]"
                >
                  Wishlist ({wishlist.length})
                </Link>
                <Link
                  to={user ? '/account' : '/login'}
                  className="text-xs uppercase tracking-[0.2em] text-[#5C564E] hover:text-[#A58B68]"
                >
                  {user ? 'My Account' : 'Sign In / Register'}
                </Link>
                {isAdmin && (
                  <Link
                    to="/admin"
                    className="text-xs uppercase tracking-[0.2em] text-[#A58B68] font-medium"
                  >
                    Admin Dashboard
                  </Link>
                )}
              </nav>
              <div className="p-6 border-t border-[#E6DDD0] bg-[#F4EFE7] text-xs text-[#5C564E] space-y-2">
                <p className="uppercase tracking-[0.18em] text-[#A58B68]">Nationwide Delivery</p>
                <p>Ask our Instagram concierge about delivery and shipping options.</p>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Search Overlay */}
      <AnimatePresence>
        {searchOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSearchOpen(false)}
              className="fixed inset-0 bg-[#252525]/45 backdrop-blur-[2px] z-50"
            />
            <motion.div
              initial={{ y: -30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -20, opacity: 0 }}
              transition={{ duration: 0.22 }}
              className="fixed top-0 left-0 right-0 bg-white z-50 border-b border-[#E6DDD0] shadow-xl"
            >
              <div className="max-w-4xl mx-auto px-6 py-8">
                <form onSubmit={handleSearchSubmit} className="flex items-center gap-4 border-b border-[#252525] pb-3">
                  <Search className="w-5 h-5 text-[#A58B68] shrink-0 stroke-[1.5]" />
                  <input
                    autoFocus
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search necklaces, pearl earrings, Zara, H&M..."
                    className="w-full text-lg sm:text-xl font-serif outline-none bg-transparent placeholder:text-[#A8A095]"
                  />
                  <button
                    type="button"
                    onClick={() => setSearchOpen(false)}
                    className="p-1 text-[#5C564E] hover:text-[#252525]"
                  >
                    <X className="w-5 h-5 stroke-[1.5]" />
                  </button>
                </form>

                {searchQuery.trim() && (
                  <div className="mt-6">
                    {searching ? (
                      <p className="text-xs uppercase tracking-[0.2em] text-[#8A7152]">Searching collection…</p>
                    ) : searchResults.length === 0 ? (
                      <p className="text-sm text-[#5C564E]">
                        No pieces matched “{searchQuery}”. Try “pearl”, “hoop”, or “bracelet”.
                      </p>
                    ) : (
                      <div>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                          {searchResults.map((p) => (
                            <Link
                              key={p.id}
                              to={`/product/${p.slug}`}
                              onClick={() => setSearchOpen(false)}
                              className="group flex items-center gap-3 p-2 hover:bg-[#FAF7F2] transition-colors"
                            >
                              <img
                                src={p.images?.[0] || '/images/cat-necklaces.webp'}
                                alt={p.name}
                                className="w-14 h-16 object-cover bg-[#F4EFE7] shrink-0"
                              />
                              <div className="min-w-0">
                                <p className="text-xs text-[#252525] font-medium truncate group-hover:text-[#A58B68]">
                                  {p.name}
                                </p>
                              </div>
                            </Link>
                          ))}
                        </div>
                        <button
                          onClick={handleSearchSubmit}
                          className="mt-5 text-[11px] uppercase tracking-[0.2em] text-[#252525] hover:text-[#A58B68] inline-flex items-center gap-2"
                        >
                          View all results <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {!searchQuery.trim() && (
                  <div className="mt-5 flex flex-wrap items-center gap-2.5 text-xs">
                    <span className="text-[#8A7152] uppercase tracking-[0.18em] mr-1">Popular:</span>
                    {['Pearl', 'Herringbone', 'Hoops', 'Ring', 'Cuff', 'Zara'].map((term) => (
                      <button
                        key={term}
                        type="button"
                        onClick={() => setSearchQuery(term)}
                        className="px-3 py-1 bg-[#F4EFE7] text-[#3B3833] hover:bg-[#D8C5A5]/50 transition-colors"
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Slide-Over Shopping Bag Drawer */}
      <AnimatePresence>
        {cartOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setCartOpen(false)}
              className="fixed inset-0 bg-[#252525]/45 backdrop-blur-[2px] z-50"
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'tween', duration: 0.28 }}
              className="fixed top-0 right-0 bottom-0 w-full max-w-[430px] bg-white z-50 flex flex-col shadow-2xl"
            >
              <div className="px-6 h-[74px] flex items-center justify-between border-b border-[#ECE4D8]">
                <h2 className="font-serif text-2xl text-[#252525]">
                  Your Bag <span className="text-[#A58B68] text-lg">({cartCount})</span>
                </h2>
                <button
                  onClick={() => setCartOpen(false)}
                  aria-label="Close bag"
                  className="p-2 text-[#5C564E] hover:text-[#252525]"
                >
                  <X className="w-5 h-5 stroke-[1.5]" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-6 py-5 divide-y divide-[#F0E9DE]">
                {cart.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center py-12">
                    <ShoppingBag className="w-10 h-10 text-[#D8C5A5] stroke-[1.2] mb-4" />
                    <p className="font-serif text-2xl text-[#252525]">Your bag is empty</p>
                    <p className="text-sm text-[#5C564E] mt-2 max-w-xs">
                      Explore curated pieces crafted to bring effortless elegance to every occasion.
                    </p>
                    <button
                      onClick={() => {
                        setCartOpen(false);
                        navigate('/shop');
                      }}
                      className="mt-6 px-7 py-3 bg-[#252525] text-[#F4EFE7] text-[11px] uppercase tracking-[0.2em] hover:bg-[#A58B68] transition-colors"
                    >
                      Explore Collection
                    </button>
                  </div>
                ) : (
                  cart.map((item) => (
                    <div key={item.id} className="py-4 flex gap-4">
                      <Link
                        to={`/product/${item.products.slug}`}
                        onClick={() => setCartOpen(false)}
                        className="w-20 h-24 bg-[#F4EFE7] shrink-0 overflow-hidden"
                      >
                        <img
                          src={item.products.images?.[0] || '/images/cat-necklaces.webp'}
                          alt={item.products.name}
                          className="w-full h-full object-cover"
                        />
                      </Link>
                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <Link
                              to={`/product/${item.products.slug}`}
                              onClick={() => setCartOpen(false)}
                              className="text-sm font-medium text-[#252525] hover:text-[#A58B68] leading-snug line-clamp-2"
                            >
                              {item.products.name}
                            </Link>
                            <button
                              onClick={() => removeCartItem(item.id)}
                              aria-label="Remove item"
                              className="text-[#A8A095] hover:text-[#8B3A3A] transition-colors p-0.5"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          {item.products.brands?.name && (
                            <p className="text-[10px] uppercase tracking-[0.16em] text-[#A58B68] mt-1">
                              {item.products.brands.name}
                            </p>
                          )}
                        </div>
                        <div className="flex items-center justify-between mt-3">
                          <div className="inline-flex items-center border border-[#E2D7C5]">
                            <button
                              onClick={() => updateCartQty(item.id, item.quantity - 1)}
                              className="w-7 h-7 flex items-center justify-center hover:bg-[#F4EFE7]"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="w-7 text-center text-xs font-medium">{item.quantity}</span>
                            <button
                              onClick={() => updateCartQty(item.id, item.quantity + 1)}
                              disabled={item.quantity >= item.products.stock}
                              className="w-7 h-7 flex items-center justify-center hover:bg-[#F4EFE7] disabled:opacity-40"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {cart.length > 0 && (
                <div className="p-6 border-t border-[#ECE4D8] bg-[#FAF7F2] space-y-4">
                  <p className="text-[11px] text-[#7A7267] text-center">
                    Contact our Instagram concierge for current prices and ordering.
                  </p>
                  <button
                    onClick={() => {
                      setCartOpen(false);
                      navigate('/checkout');
                    }}
                    className="w-full py-3.5 bg-[#252525] text-[#F4EFE7] text-[11px] uppercase tracking-[0.22em] hover:bg-[#A58B68] transition-colors"
                  >
                    Continue to Instagram Orders
                  </button>
                  <button
                    onClick={() => setCartOpen(false)}
                    className="w-full text-center text-[11px] uppercase tracking-[0.18em] text-[#5C564E] hover:text-[#252525]"
                  >
                    Continue Shopping
                  </button>
                </div>
              )}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Toast Notifications */}
      <div className="fixed bottom-5 left-1/2 -translate-x-1/2 sm:left-5 sm:translate-x-0 z-[60] flex flex-col gap-2 w-[90%] max-w-sm pointer-events-none">
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              className="pointer-events-auto flex items-center gap-3 px-4 py-3 bg-[#252525] text-[#F4EFE7] border border-[#D8C5A5]/40 shadow-xl text-xs"
            >
              {toast.tone === 'success' && <CheckCircle2 className="w-4 h-4 text-[#D8C5A5] shrink-0" />}
              {toast.tone === 'error' && <AlertCircle className="w-4 h-4 text-[#E6A29B] shrink-0" />}
              {toast.tone === 'info' && <Info className="w-4 h-4 text-[#D8C5A5] shrink-0" />}
              <span className="flex-1 tracking-wide">{toast.message}</span>
              <button onClick={() => dismissToast(toast.id)} className="text-[#A8A095] hover:text-white">
                <X className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
