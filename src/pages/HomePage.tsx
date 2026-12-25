import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Sparkles,
  ShieldCheck,
  Truck,
  HeartHandshake,
  Gem,
  Instagram,
  Check,
} from 'lucide-react';
import { apiFetch, asArray } from '../lib/api';
import { useStore } from '../contexts/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { INSTAGRAM_HANDLE, INSTAGRAM_PROFILE_URL } from '../components/InstagramInquiryLink';
import type { Category, Brand, Product } from '../types';
import { FALLBACK_BRANDS, FALLBACK_CATEGORIES, FALLBACK_PRODUCTS } from '../lib/catalogFallback';

export function HomePage() {
  const { showToast } = useStore();
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [featured, setFeatured] = useState<Product[]>([]);
  const [newArrivals, setNewArrivals] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [subscribedMsg, setSubscribedMsg] = useState('');

  const loadHome = async () => {
    setLoading(true);
    setLoadError('');
    try {
      const [cats, brs, feat, fresh] = await Promise.all([
        apiFetch<Category[]>('/api/catalog?resource=categories'),
        apiFetch<Brand[]>('/api/catalog?resource=brands'),
        apiFetch<Product[]>('/api/catalog?resource=products&featured=true'),
        apiFetch<Product[]>('/api/catalog?resource=products&is_new=true'),
      ]);
      const categoryData = asArray<Category>(cats);
      const brandData = asArray<Brand>(brs);
      const featuredData = asArray<Product>(feat);
      const freshData = asArray<Product>(fresh);
      setCategories(categoryData.length ? categoryData : FALLBACK_CATEGORIES);
      setBrands(brandData.length ? brandData : FALLBACK_BRANDS);
      setFeatured(featuredData.length ? featuredData.slice(0, 8) : FALLBACK_PRODUCTS.filter((item) => item.is_featured).slice(0, 8));
      setNewArrivals(freshData.length ? freshData.slice(0, 4) : FALLBACK_PRODUCTS.filter((item) => item.is_new).slice(0, 4));
    } catch (err) {
      setCategories(FALLBACK_CATEGORIES);
      setBrands(FALLBACK_BRANDS);
      setFeatured(FALLBACK_PRODUCTS.filter((item) => item.is_featured).slice(0, 8));
      setNewArrivals(FALLBACK_PRODUCTS.filter((item) => item.is_new).slice(0, 4));
      setLoadError((err as Error).message || 'Unable to load collection right now.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHome();
  }, []);

  const handleNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    try {
      const res = await apiFetch<{ message: string }>('/api/engagement?type=newsletter', {
        method: 'POST',
        body: JSON.stringify({ email }),
      });
      setSubscribedMsg(res.message);
      setEmail('');
      showToast('Thank you for joining the Hayaas journal');
    } catch (err) {
      showToast((err as Error).message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const whyPillars = [
    {
      icon: Sparkles,
      title: 'Carefully Curated Collections',
      text: 'Every silhouette is hand-selected for modern versatility—from refined daytime layering to evening grace.',
    },
    {
      icon: Gem,
      title: 'Quality-Focused Selection',
      text: 'Fine finishes, luminous pearls, and skin-friendly alloys chosen for lasting shine and everyday comfort.',
    },
    {
      icon: ShieldCheck,
      title: 'Secure Ordering',
      text: 'Our Instagram concierge answers product questions and helps coordinate orders across Pakistan.',
    },
    {
      icon: Truck,
      title: 'Delivery Across Pakistan',
      text: 'Carefully cushioned luxury packaging dispatched promptly to Karachi, Lahore, Islamabad, and beyond.',
    },
    {
      icon: HeartHandshake,
      title: 'Dedicated Customer Support',
      text: 'Personal styling guidance and responsive order assistance over WhatsApp and email.',
    },
  ];

  const igGallery = [
    { img: '/images/ig-lifestyle-2.webp', caption: 'Golden hour layering' },
    { img: '/images/prod-pearl-drops.webp', caption: 'Baroque luminous drops' },
    { img: '/images/ig-lifestyle-1.webp', caption: 'Morning rituals in gold' },
    { img: '/images/prod-molten-cuff.webp', caption: 'Sculptural forms' },
    { img: '/images/prod-jewellery-box.webp', caption: 'Travel keepsake edits' },
    { img: '/images/prod-solitaire-ring.webp', caption: 'Quiet statement rings' },
  ];

  return (
    <div>
      {/* 1. Editorial Hero Banner */}
      <section className="relative bg-[#F4EFE7] lg:min-h-[82vh] lg:flex lg:items-center overflow-hidden">
        {/* Mobile editorial split image (zero text overlap over model) */}
        <div className="relative aspect-[4/3] sm:aspect-[16/10] w-full overflow-hidden lg:hidden">
          <img
            src="/images/hero-editorial.webp"
            onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = '/images/image-placeholder.webp'; }}
            alt="Hayaas Jewellery Collection editorial campaign"
            className="w-full h-full object-cover object-[68%_15%]"
          />
          <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#F4EFE7] to-transparent" />
        </div>

        {/* Desktop full-bleed editorial campaign */}
        <img
          src="/images/hero-editorial.webp"
          onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = '/images/image-placeholder.webp'; }}
          alt="Hayaas Jewellery Collection editorial campaign"
          className="hidden lg:block absolute inset-0 w-full h-full object-cover object-[68%_16%]"
        />
        <div className="hidden lg:block absolute inset-0 bg-gradient-to-r from-[#F4EFE7]/95 via-[#F4EFE7]/68 to-transparent" />

        <div className="relative z-10 max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 w-full py-10 sm:py-14 lg:py-20">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
            className="max-w-xl"
          >
            <p className="text-[10px] sm:text-[11px] uppercase tracking-[0.28em] text-[#8A7152] font-medium mb-4 sm:mb-5">
              Style • Elegance • Everyday Luxury
            </p>
            <h1 className="font-serif text-[42px] sm:text-[56px] lg:text-[72px] font-medium leading-[1.04] text-[#252525] tracking-[-0.01em]">
              Elegance That Speaks Without Words.
            </h1>
            <p className="mt-5 sm:mt-6 text-[14px] sm:text-base text-[#4A443C] leading-relaxed max-w-md">
              Discover carefully curated jewellery designed to complement your unique style.
            </p>

            <div className="mt-7 sm:mt-9 flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3.5 sm:gap-4">
              <Link
                to="/shop"
                className="px-8 py-3.5 bg-[#252525] text-[#F4EFE7] text-[11px] uppercase tracking-[0.22em] hover:bg-[#A58B68] transition-colors inline-flex items-center justify-center gap-2.5"
              >
                Explore Collection <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                to="/about"
                className="px-8 py-3.5 bg-white/85 backdrop-blur-sm border border-[#252525]/35 text-[#252525] text-[11px] uppercase tracking-[0.22em] hover:border-[#252525] hover:bg-white transition-colors text-center"
              >
                Discover More
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. Quiet Editorial Statement Band */}
      <section className="bg-white border-b border-[#ECE4D8]">
        <div className="max-w-4xl mx-auto px-6 py-12 text-center">
          <p className="font-serif italic text-xl sm:text-2xl text-[#4E463D] leading-relaxed">
            “Curated fashion jewellery inspired by international runways—selected for effortless
            daily grace across Pakistan.”
          </p>
        </div>
      </section>

      {/* 3. Shop By Collection (5 Categories) */}
      <section className="py-16 lg:py-24 bg-[#FAF7F2]">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 lg:mb-12">
            <div>
              <p className="text-[10px] uppercase tracking-[0.26em] text-[#A58B68]">
                The Collections
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-[44px] text-[#252525] mt-2 leading-tight">
                Curated by Silhouette
              </h2>
            </div>
            <Link
              to="/shop"
              className="text-[11px] uppercase tracking-[0.2em] text-[#252525] hover:text-[#A58B68] inline-flex items-center gap-2 luxury-link self-start sm:self-auto"
            >
              View All Pieces <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="aspect-[3/4] bg-[#EFE9DF] animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5">
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  to={`/shop?category=${cat.slug}`}
                  className="group relative overflow-hidden bg-[#F4EFE7] border border-[#EAE2D6]"
                >
                  <div className="aspect-[3/4] overflow-hidden">
                    <img
                      src={cat.image_url || '/images/cat-necklaces.webp'}
                      onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = '/images/image-placeholder.webp'; }}
                      alt={cat.name}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.06]"
                    />
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-[#252525]/65 via-[#252525]/10 to-transparent" />
                  <div className="absolute bottom-0 inset-x-0 p-4 sm:p-5 flex items-end justify-between text-white">
                    <div>
                      <h3 className="font-serif text-xl sm:text-2xl leading-none">{cat.name}</h3>
                      <p className="text-[10px] uppercase tracking-[0.2em] text-[#F4EFE7]/85 mt-1.5 group-hover:text-[#D8C5A5] transition-colors">
                        Explore
                      </p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#D8C5A5] -translate-x-1 opacity-75 group-hover:translate-x-0 group-hover:opacity-100 transition-all" />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 4. Featured Collection */}
      <section className="py-16 lg:py-24 bg-white border-y border-[#ECE4D8]">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-[10px] uppercase tracking-[0.26em] text-[#A58B68]">
              Featured Selection
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-[46px] text-[#252525] mt-2">
              Everyday Signature Pieces
            </h2>
            <p className="text-sm text-[#5C564E] mt-3">
              Handpicked favourites designed to layer effortlessly from morning appointments to
              evening gatherings.
            </p>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="space-y-3">
                  <div className="aspect-[3/4] bg-[#F4EFE7] animate-pulse" />
                  <div className="h-4 w-2/3 bg-[#F4EFE7] animate-pulse" />
                  <div className="h-3 w-1/3 bg-[#F4EFE7] animate-pulse" />
                </div>
              ))}
            </div>
          ) : loadError ? (
            <div className="max-w-lg mx-auto py-12 px-6 text-center bg-[#FAF7F2] border border-[#E6DDD0]">
              <p className="font-serif text-2xl text-[#252525]">Collection temporarily unavailable</p>
              <p className="text-xs text-[#6A6258] mt-2">{loadError}</p>
              <button
                onClick={loadHome}
                className="mt-5 px-6 py-2.5 bg-[#252525] text-[#F4EFE7] text-[10px] uppercase tracking-[0.2em] hover:bg-[#A58B68] transition-colors"
              >
                Try Again
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
              {featured.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}

          <div className="mt-12 text-center">
            <Link
              to="/shop"
              className="inline-flex items-center gap-2.5 px-9 py-3.5 border border-[#252525] text-[#252525] text-[11px] uppercase tracking-[0.22em] hover:bg-[#252525] hover:text-[#F4EFE7] transition-colors"
            >
              Shop Full Collection <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* 5. Curated Multi-Brand Edit (H&M, Zara, Mango — Transparent Disclaimer) */}
      <section className="py-16 lg:py-24 bg-[#F4EFE7]">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
          <div className="max-w-2xl mb-12">
            <p className="text-[10px] uppercase tracking-[0.26em] text-[#8A7152]">
              Multi-Brand Curation
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-[46px] text-[#252525] mt-2">
              Internationally Inspired Edits
            </h2>
            <p className="text-sm text-[#5C564E] mt-3 leading-relaxed">
              We source authentic, contemporary fashion jewellery from globally admired high-street
              labels including H&amp;M, Zara, and Mango alongside our own signature curation.
              <span className="block text-xs text-[#7A7267] mt-2 italic">
                Disclosure: Hayaas is an independent multi-brand retailer. Featured items are
                genuinely sourced and curated; we are not an official partner or affiliate of these
                brands.
              </span>
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {brands.map((brand) => (
              <Link
                key={brand.id}
                to={`/shop?brand=${brand.slug}`}
                className="group bg-white border border-[#E6DDD0] hover:border-[#A58B68] transition-all flex flex-col"
              >
                <div className="aspect-[4/3] overflow-hidden bg-[#FAF7F2]">
                  <img
                    src={brand.image_url || '/images/brand-story.webp'}
                    alt={`${brand.name} curated edit`}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-[1.05] transition-transform duration-700"
                  />
                </div>
                <div className="p-6 flex flex-col flex-1 justify-between">
                  <div>
                    <h3 className="font-serif text-2xl tracking-[0.06em] text-[#252525]">
                      {brand.name}
                    </h3>
                    <p className="text-xs text-[#5C564E] mt-2 leading-relaxed">
                      {brand.description}
                    </p>
                  </div>
                  <div className="mt-5 pt-4 border-t border-[#F0E9DE] flex items-center justify-between text-[10px] uppercase tracking-[0.2em] text-[#8A7152] group-hover:text-[#252525] transition-colors">
                    <span>Explore Edit</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 6. New Arrivals Row */}
      {newArrivals.length > 0 && (
        <section className="py-16 lg:py-22 bg-[#FAF7F2]">
          <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <p className="text-[10px] uppercase tracking-[0.26em] text-[#A58B68]">Just In</p>
                <h2 className="font-serif text-3xl sm:text-4xl text-[#252525] mt-2">
                  Latest Arrivals
                </h2>
              </div>
              <Link
                to="/shop?is_new=true"
                className="text-[11px] uppercase tracking-[0.2em] text-[#252525] hover:text-[#A58B68] inline-flex items-center gap-2 luxury-link self-start sm:self-auto"
              >
                See What&apos;s New <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              {newArrivals.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 7. Why Choose Hayaas */}
      <section className="py-16 lg:py-24 bg-white border-y border-[#ECE4D8]">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
          <div className="text-center max-w-xl mx-auto mb-14">
            <p className="text-[10px] uppercase tracking-[0.26em] text-[#A58B68]">The Promise</p>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#252525] mt-2">
              Why Choose Hayaas
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 lg:gap-5">
            {whyPillars.map(({ icon: Icon, title, text }) => (
              <div
                key={title}
                className="p-6 bg-[#FAF7F2] border border-[#EDE5D8] flex flex-col items-center text-center"
              >
                <div className="w-11 h-11 rounded-full bg-white border border-[#D8C5A5] flex items-center justify-center text-[#A58B68] mb-5">
                  <Icon className="w-5 h-5 stroke-[1.4]" />
                </div>
                <h3 className="font-serif text-xl text-[#252525] leading-snug">{title}</h3>
                <p className="text-xs text-[#5C564E] mt-2.5 leading-relaxed">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Brand Story Editorial Split */}
      <section className="py-16 lg:py-24 bg-[#FAF7F2]">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
            <div className="lg:col-span-6">
              <div className="relative p-3 bg-white border border-[#E6DDD0]">
                <img
                  src="/images/brand-story.webp"
                  alt="Curated gold jewellery box by Hayaas"
                  loading="lazy"
                  className="w-full aspect-[4/5] object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-6 space-y-6 lg:pl-6">
              <p className="text-[10px] uppercase tracking-[0.26em] text-[#A58B68]">Our Story</p>
              <h2 className="font-serif text-4xl sm:text-5xl text-[#252525] leading-[1.08]">
                A Quiet Celebration of Modern Femininity.
              </h2>
              <p className="text-[15px] text-[#5C564E] leading-relaxed">
                Born from a desire to make refined, international-standard fashion jewellery
                effortlessly accessible in Pakistan, Hayaas curates pieces that whisper elegance
                rather than demand attention.
              </p>
              <p className="text-[15px] text-[#5C564E] leading-relaxed">
                We believe everyday luxury should feel personal, trustworthy, and enduring. From
                thoughtful gift-ready packaging to personal Instagram ordering and attentive
                nationwide delivery, every detail is shaped around the modern Pakistani woman.
              </p>
              <div className="pt-2 grid grid-cols-3 gap-6 border-t border-[#E6DDD0] max-w-md">
                <div>
                  <div className="font-serif text-3xl text-[#252525]">100%</div>
                  <div className="text-[10px] uppercase tracking-[0.16em] text-[#8A7152] mt-1">
                    Quality Checked
                  </div>
                </div>
                <div>
                  <div className="font-serif text-3xl text-[#252525]">IG</div>
                  <div className="text-[10px] uppercase tracking-[0.16em] text-[#8A7152] mt-1">
                    Personal Concierge
                  </div>
                </div>
                <div>
                  <div className="font-serif text-3xl text-[#252525]">2–5</div>
                  <div className="text-[10px] uppercase tracking-[0.16em] text-[#8A7152] mt-1">
                    Day Delivery
                  </div>
                </div>
              </div>
              <Link
                to="/about"
                className="inline-flex items-center gap-2.5 px-8 py-3.5 bg-[#252525] text-[#F4EFE7] text-[11px] uppercase tracking-[0.22em] hover:bg-[#A58B68] transition-colors mt-2"
              >
                Read Our Philosophy <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 9. Instagram Gallery */}
      <section className="py-16 lg:py-24 bg-white border-t border-[#ECE4D8]">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-[10px] uppercase tracking-[0.26em] text-[#A58B68]">
                {INSTAGRAM_HANDLE}
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl text-[#252525] mt-2">
                Follow Our Style Journey
              </h2>
            </div>
            <a
              href={INSTAGRAM_PROFILE_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-[#252525] hover:text-[#A58B68] luxury-link self-start sm:self-auto"
            >
              <Instagram className="w-4 h-4 stroke-[1.5]" /> Follow on Instagram
            </a>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
            {igGallery.map((item) => (
              <a
                key={item.caption}
                href={INSTAGRAM_PROFILE_URL}
                target="_blank"
                rel="noreferrer"
                className="group relative aspect-square overflow-hidden bg-[#F4EFE7]"
              >
                <img
                  src={item.img}
                  alt={item.caption}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.07]"
                />
                <div className="absolute inset-0 bg-[#252525]/0 group-hover:bg-[#252525]/45 transition-colors flex flex-col items-center justify-center p-3 text-center">
                  <Instagram className="w-5 h-5 text-white opacity-0 group-hover:opacity-100 transition-opacity stroke-[1.5]" />
                  <span className="text-[10px] uppercase tracking-[0.16em] text-white mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    {item.caption}
                  </span>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* 10. Newsletter */}
      <section className="py-18 lg:py-24 bg-[#F4EFE7] border-t border-[#E6DDD0]">
        <div className="max-w-2xl mx-auto px-6 text-center">
          <p className="text-[10px] uppercase tracking-[0.28em] text-[#8A7152]">The Journal</p>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-[46px] text-[#252525] mt-2 leading-tight">
            Be the First to Discover What&apos;s New
          </h2>
          <p className="text-sm text-[#5C564E] mt-3 leading-relaxed">
            Receive quiet invitations to new seasonal drops, restock alerts, and subscriber-only
            privileges from the Hayaas concierge.
          </p>

          {subscribedMsg ? (
            <div className="mt-8 inline-flex items-center gap-2.5 px-6 py-3.5 bg-white border border-[#D8C5A5] text-sm text-[#252525]">
              <Check className="w-4 h-4 text-[#A58B68]" />
              <span>{subscribedMsg}</span>
            </div>
          ) : (
            <form
              onSubmit={handleNewsletter}
              className="mt-8 flex flex-col sm:flex-row gap-3 max-w-lg mx-auto"
            >
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                className="flex-1 bg-white border border-[#DDD2C2] px-4 py-3.5 text-sm outline-none focus:border-[#A58B68] transition-colors placeholder:text-[#9E9589]"
              />
              <button
                type="submit"
                disabled={submitting}
                className="px-8 py-3.5 bg-[#252525] text-[#F4EFE7] text-[11px] uppercase tracking-[0.22em] hover:bg-[#A58B68] disabled:opacity-60 transition-colors shrink-0"
              >
                {submitting ? 'Joining…' : 'Subscribe'}
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
