import { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, X, Search } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { apiFetch, asArray } from '../lib/api';
import { ProductCard } from '../components/ProductCard';
import type { Category, Brand, Product } from '../types';
import { FALLBACK_BRANDS, FALLBACK_CATEGORIES, FALLBACK_PRODUCTS } from '../lib/catalogFallback';

export function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const selectedCategory = searchParams.get('category') || 'all';
  const selectedBrand = searchParams.get('brand') || 'all';
  const selectedSort = searchParams.get('sort') || 'featured';
  const searchQuery = searchParams.get('search') || '';
  const onlyInStock = searchParams.get('in_stock') === 'true';
  const onlyNew = searchParams.get('is_new') === 'true';
  const viewMode = searchParams.get('view') || '';

  const [localSearch, setLocalSearch] = useState(searchQuery);
  const fallbackProducts = useMemo(() => {
    const filtered = FALLBACK_PRODUCTS.filter((product) => {
      const matchesCategory =
        selectedCategory === 'all' || product.categories?.slug === selectedCategory;
      const matchesBrand = selectedBrand === 'all' || product.brands?.slug === selectedBrand;
      const matchesStock = !onlyInStock || Number(product.stock) > 0;
      const matchesNew = !onlyNew || product.is_new;
      const query = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !query ||
        `${product.name} ${product.description || ''} ${product.sku || ''}`.toLowerCase().includes(query);
      return matchesCategory && matchesBrand && matchesStock && matchesNew && matchesSearch;
    });
    if (selectedSort === 'name_asc') {
      return filtered.sort((a, b) => a.name.localeCompare(b.name));
    }
    return filtered;
  }, [selectedCategory, selectedBrand, onlyInStock, onlyNew, searchQuery, selectedSort]);

  useEffect(() => {
    setLocalSearch(searchQuery);
  }, [searchQuery]);

  useEffect(() => {
    Promise.all([
      apiFetch<Category[]>('/api/catalog?resource=categories'),
      apiFetch<Brand[]>('/api/catalog?resource=brands'),
    ])
      .then(([cats, brs]) => {
        const categoryData = asArray<Category>(cats);
        const brandData = asArray<Brand>(brs);
        setCategories(categoryData.length ? categoryData : FALLBACK_CATEGORIES);
        setBrands(brandData.length ? brandData : FALLBACK_BRANDS);
      })
      .catch(() => {
        setCategories(FALLBACK_CATEGORIES);
        setBrands(FALLBACK_BRANDS);
      });
  }, []);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      setError('');
      try {
        const params = new URLSearchParams({ resource: 'products' });
        if (selectedCategory !== 'all') params.set('category', selectedCategory);
        if (selectedBrand !== 'all') params.set('brand', selectedBrand);
        if (selectedSort) params.set('sort', selectedSort);
        if (searchQuery) params.set('search', searchQuery);
        if (onlyInStock) params.set('in_stock', 'true');
        if (onlyNew) params.set('is_new', 'true');

        const data = await apiFetch<Product[]>(`/api/catalog?${params.toString()}`);
        const productData = asArray<Product>(data);
        setProducts(productData.length ? productData : fallbackProducts);
      } catch {
        setProducts(fallbackProducts);
        setError('Showing our curated preview collection; contact Instagram for live availability.');
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [selectedCategory, selectedBrand, selectedSort, searchQuery, onlyInStock, onlyNew, fallbackProducts]);

  const updateParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'all' || value === 'false') next.delete(key);
    else next.set(key, value);
    next.delete('view');
    setSearchParams(next);
  };

  const clearAllFilters = () => {
    setSearchParams({});
    setLocalSearch('');
  };

  const activeCategoryObj = useMemo(
    () => categories.find((c) => c.slug === selectedCategory),
    [categories, selectedCategory]
  );
  const activeBrandObj = useMemo(
    () => brands.find((b) => b.slug === selectedBrand),
    [brands, selectedBrand]
  );
  const pageTitle = activeCategoryObj
    ? activeCategoryObj.name
    : activeBrandObj
    ? `${activeBrandObj.name} Edit`
    : onlyNew
    ? 'New Arrivals'
    : viewMode === 'brands'
    ? 'Curated Brands'
    : viewMode === 'collections'
    ? 'All Collections'
    : 'Shop All Jewellery';

  const activeFilterCount =
    (selectedCategory !== 'all' ? 1 : 0) +
    (selectedBrand !== 'all' ? 1 : 0) +
    (onlyInStock ? 1 : 0) +
    (onlyNew ? 1 : 0) +
    (searchQuery ? 1 : 0);

  const filterPanel = (
    <div className="space-y-8">
      {/* Search inside filters */}
      <div>
        <h3 className="text-[10px] uppercase tracking-[0.22em] text-[#8A7152] font-sans font-medium mb-3">
          Search
        </h3>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            updateParam('search', localSearch.trim() || null);
            setMobileFilterOpen(false);
          }}
          className="relative"
        >
          <input
            type="text"
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            placeholder="Keyword, SKU, pearl..."
            className="w-full bg-white border border-[#E2D7C5] px-3.5 py-2.5 pr-9 text-xs outline-none focus:border-[#A58B68]"
          />
          <button
            type="submit"
            aria-label="Apply search"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#8A7152]"
          >
            <Search className="w-3.5 h-3.5" />
          </button>
        </form>
      </div>

      {/* Categories */}
      <div>
        <h3 className="text-[10px] uppercase tracking-[0.22em] text-[#8A7152] font-sans font-medium mb-3">
          Category
        </h3>
        <ul className="space-y-2 text-sm">
          <li>
            <button
              onClick={() => {
                updateParam('category', 'all');
                setMobileFilterOpen(false);
              }}
              className={`w-full text-left py-1 transition-colors ${
                selectedCategory === 'all'
                  ? 'text-[#252525] font-medium'
                  : 'text-[#6A6258] hover:text-[#A58B68]'
              }`}
            >
              All Pieces
            </button>
          </li>
          {categories.map((cat) => (
            <li key={cat.id}>
              <button
                onClick={() => {
                  updateParam('category', cat.slug);
                  setMobileFilterOpen(false);
                }}
                className={`w-full text-left py-1 transition-colors ${
                  selectedCategory === cat.slug
                    ? 'text-[#A58B68] font-medium'
                    : 'text-[#6A6258] hover:text-[#252525]'
                }`}
              >
                {cat.name}
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* Brands */}
      <div>
        <h3 className="text-[10px] uppercase tracking-[0.22em] text-[#8A7152] font-sans font-medium mb-3">
          Curated Source
        </h3>
        <ul className="space-y-2 text-sm">
          <li>
            <button
              onClick={() => {
                updateParam('brand', 'all');
                setMobileFilterOpen(false);
              }}
              className={`w-full text-left py-1 transition-colors ${
                selectedBrand === 'all'
                  ? 'text-[#252525] font-medium'
                  : 'text-[#6A6258] hover:text-[#A58B68]'
              }`}
            >
              All Curated Edits
            </button>
          </li>
          {brands.map((br) => (
            <li key={br.id}>
              <button
                onClick={() => {
                  updateParam('brand', br.slug);
                  setMobileFilterOpen(false);
                }}
                className={`w-full text-left py-1 transition-colors ${
                  selectedBrand === br.slug
                    ? 'text-[#A58B68] font-medium'
                    : 'text-[#6A6258] hover:text-[#252525]'
                }`}
              >
                {br.name}
              </button>
            </li>
          ))}
        </ul>
        <p className="text-[10px] text-[#8C8478] mt-3 leading-relaxed italic">
          Independently sourced fashion pieces; not official brand partnerships.
        </p>
      </div>

      {/* Availability & New */}
      <div className="space-y-3 border-t border-[#EAE2D6] pt-6">
        <label className="flex items-center gap-2.5 text-sm text-[#3B3833] cursor-pointer">
          <input
            type="checkbox"
            checked={onlyInStock}
            onChange={(e) => updateParam('in_stock', e.target.checked ? 'true' : null)}
            className="accent-[#A58B68] w-4 h-4"
          />
          In stock only
        </label>
        <label className="flex items-center gap-2.5 text-sm text-[#3B3833] cursor-pointer">
          <input
            type="checkbox"
            checked={onlyNew}
            onChange={(e) => updateParam('is_new', e.target.checked ? 'true' : null)}
            className="accent-[#A58B68] w-4 h-4"
          />
          New arrivals only
        </label>
      </div>

      {activeFilterCount > 0 && (
        <button
          onClick={() => {
            clearAllFilters();
            setMobileFilterOpen(false);
          }}
          className="text-[11px] uppercase tracking-[0.18em] text-[#8B3A3A] hover:underline"
        >
          Reset all filters
        </button>
      )}
    </div>
  );

  return (
    <div className="bg-[#FAF7F2] min-h-screen">
      {/* Editorial Header */}
      <div className="bg-[#F4EFE7] border-b border-[#E6DDD0]">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-12 lg:py-16">
          <p className="text-[10px] uppercase tracking-[0.26em] text-[#8A7152]">
            Hayaas Jewellery Collection
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl text-[#252525] mt-2">{pageTitle}</h1>
          <p className="text-sm text-[#5C564E] mt-3 max-w-2xl leading-relaxed">
            {activeCategoryObj?.description ||
              activeBrandObj?.description ||
              'Explore our curated selection of modern necklaces, earrings, bracelets, rings, and refined hair & keepsake accessories—available with Cash on Delivery across Pakistan.'}
          </p>
          {activeBrandObj?.origin_note && (
            <p className="text-xs italic text-[#7A7267] mt-2">{activeBrandObj.origin_note}</p>
          )}
        </div>
      </div>

      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-10 lg:py-14">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-8 border-b border-[#E6DDD0]">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileFilterOpen(true)}
              className="lg:hidden inline-flex items-center gap-2 px-4 py-2 bg-white border border-[#D8C5A5] text-[11px] uppercase tracking-[0.18em] text-[#252525]"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Filters {activeFilterCount > 0 ? `(${activeFilterCount})` : ''}
            </button>
            <span className="text-xs text-[#6A6258]">
              {loading ? 'Loading collection…' : `${products.length} piece${products.length === 1 ? '' : 's'}`}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <label htmlFor="sort-select" className="text-[11px] uppercase tracking-[0.18em] text-[#8A7152] hidden sm:inline">
              Sort
            </label>
            <select
              id="sort-select"
              value={selectedSort}
              onChange={(e) => updateParam('sort', e.target.value)}
              className="bg-white border border-[#E2D7C5] px-3.5 py-2 text-xs text-[#252525] outline-none focus:border-[#A58B68]"
            >
              <option value="featured">Featured</option>
              <option value="name_asc">Name: A – Z</option>
              <option value="oldest">Classic First</option>
            </select>
          </div>
        </div>

        {/* Active filter pills */}
        {activeFilterCount > 0 && (
          <div className="flex flex-wrap items-center gap-2 mb-7">
            {selectedCategory !== 'all' && (
              <button
                onClick={() => updateParam('category', null)}
                className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#252525] text-[#F4EFE7] text-[10px] uppercase tracking-[0.16em]"
              >
                {activeCategoryObj?.name || selectedCategory} <X className="w-3 h-3" />
              </button>
            )}
            {selectedBrand !== 'all' && (
              <button
                onClick={() => updateParam('brand', null)}
                className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#252525] text-[#F4EFE7] text-[10px] uppercase tracking-[0.16em]"
              >
                {activeBrandObj?.name || selectedBrand} <X className="w-3 h-3" />
              </button>
            )}
            {searchQuery && (
              <button
                onClick={() => updateParam('search', null)}
                className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#252525] text-[#F4EFE7] text-[10px] uppercase tracking-[0.16em]"
              >
                “{searchQuery}” <X className="w-3 h-3" />
              </button>
            )}
            {onlyInStock && (
              <button
                onClick={() => updateParam('in_stock', null)}
                className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#252525] text-[#F4EFE7] text-[10px] uppercase tracking-[0.16em]"
              >
                In Stock <X className="w-3 h-3" />
              </button>
            )}
            {onlyNew && (
              <button
                onClick={() => updateParam('is_new', null)}
                className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#252525] text-[#F4EFE7] text-[10px] uppercase tracking-[0.16em]"
              >
                New Arrivals <X className="w-3 h-3" />
              </button>
            )}
            <button
              onClick={clearAllFilters}
              className="text-[11px] text-[#8A7152] hover:text-[#252525] ml-2 underline"
            >
              Clear all
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Desktop Sidebar */}
          <aside className="hidden lg:block lg:col-span-3 pr-4">{filterPanel}</aside>

          {/* Product Grid */}
          <div className="lg:col-span-9">
            {error && (
              <div className="p-6 bg-[#F6EAEA] border border-[#E0BDBD] text-sm text-[#8B3A3A] mb-6">
                {error}
              </div>
            )}

            {loading ? (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="space-y-3">
                    <div className="aspect-[3/4] bg-[#EFE9DF] animate-pulse" />
                    <div className="h-4 w-3/4 bg-[#EFE9DF] animate-pulse" />
                    <div className="h-3 w-1/3 bg-[#EFE9DF] animate-pulse" />
                  </div>
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="py-20 text-center bg-white border border-[#ECE4D8]">
                <h2 className="font-serif text-3xl text-[#252525]">No pieces found</h2>
                <p className="text-sm text-[#5C564E] mt-2">
                  Try widening your filters or exploring all curated jewellery pieces.
                </p>
                <button
                  onClick={clearAllFilters}
                  className="mt-6 px-7 py-3 bg-[#252525] text-[#F4EFE7] text-[11px] uppercase tracking-[0.2em] hover:bg-[#A58B68] transition-colors"
                >
                  View All Pieces
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      <AnimatePresence>
        {mobileFilterOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileFilterOpen(false)}
              className="fixed inset-0 bg-[#252525]/45 z-50 lg:hidden"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'tween', duration: 0.25 }}
              className="fixed top-0 left-0 bottom-0 w-[86%] max-w-[340px] bg-[#FAF7F2] z-50 flex flex-col lg:hidden shadow-2xl"
            >
              <div className="px-6 h-16 border-b border-[#E6DDD0] flex items-center justify-between">
                <span className="font-serif text-2xl">Filter &amp; Refine</span>
                <button onClick={() => setMobileFilterOpen(false)} className="p-2">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-6">{filterPanel}</div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
