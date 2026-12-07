import React, { useState, useRef, useCallback, useEffect, useMemo } from 'react';
import { LayoutGrid, Hash, Info, List } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import CategoryBar from '../components/CategoryBar';
import ProductCard from '../components/ProductCard';
import { useProducts } from '../hooks/api/useProductsApi';
import { useCategories } from '../hooks/api/useCategoriesApi';
import PageTransition from '../components/PageTransition';
import { useSwipeGesture } from '../hooks/useSwipeGesture';
import { useCafeStatus } from '../hooks/api/useCafeApi';
import HaloDivider from '../components/HaloDivider';
import { useTranslation } from '../store/useLanguageStore';
import { TableUnavailableModal } from '../components/TableUnavailableModal';
import SEO from '../components/SEO';

const Home: React.FC = () => {
  const navigate = useNavigate();
  const { tableNum } = useParams<{ tableNum?: string }>();
  
  const activeTableNum = useMemo(() => {
    if (tableNum && /^\d+$/.test(tableNum)) return tableNum;
    if (typeof window !== 'undefined') {
      const match = window.location.pathname.match(/^\/(\d+)(?:\/tables)?\/?$/);
      if (match) return match[1];
    }
    return null;
  }, [tableNum]);

  const isTableActive = Boolean(activeTableNum);

  useEffect(() => {
    if (activeTableNum) {
      sessionStorage.setItem('arsia_table_number', activeTableNum);
    }
  }, [activeTableNum]);

  const [selectedCategory, setSelectedCategory] = useState<string>(() => {
    return sessionStorage.getItem('arsia_selected_category') || '';
  });
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [isPinned, setIsPinned] = useState(false);
  const [isTableModalOpen, setIsTableModalOpen] = useState(false);
  
  const { data: cafeStatus } = useCafeStatus();
  const isClosed = cafeStatus?.isClosed || false;

  const { t, isRTL } = useTranslation();

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 12) return t('greeting_morning');
    if (hour >= 12 && hour < 17) return t('greeting_noon');
    if (hour >= 17 && hour < 20) return t('greeting_evening');
    return t('greeting_night');
  };

  useEffect(() => {
    const savedScroll = sessionStorage.getItem('arsia_scroll_y');
    if (savedScroll) {
      window.scrollTo(0, Number(savedScroll));
      sessionStorage.removeItem('arsia_scroll_y');
    }

    const handleScroll = () => {
      // Pin CategoryBar when header has scrolled out of view (~100px)
      if (window.scrollY > 100) {
        setIsPinned(true);
      } else {
        setIsPinned(false);
      }
      sessionStorage.setItem('arsia_scroll_y', String(window.scrollY));
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const { data: categories = [], isLoading: categoriesLoading } = useCategories();

  useEffect(() => {
    if (categories.length > 0) {
      const savedCategory = sessionStorage.getItem('arsia_selected_category');
      if (savedCategory && categories.some(c => c.id === savedCategory)) {
        setSelectedCategory(savedCategory);
      } else if (!selectedCategory || !categories.some(c => c.id === selectedCategory)) {
        setSelectedCategory(categories[0].id);
      }
    }
  }, [categories]);

  // Swipe to change categories in RTL vs LTR
  const handleSwipeLeft = () => {
    if (!categories || categories.length === 0) return;
    const currentIndex = categories.findIndex(c => c.id === selectedCategory);
    if (isRTL) {
      if (currentIndex !== -1 && currentIndex < categories.length - 1) {
        setSelectedCategory(categories[currentIndex + 1].id);
      }
    } else {
      if (currentIndex > 0) {
        setSelectedCategory(categories[currentIndex - 1].id);
      }
    }
  };

  const handleSwipeRight = () => {
    if (!categories || categories.length === 0) return;
    const currentIndex = categories.findIndex(c => c.id === selectedCategory);
    if (isRTL) {
      if (currentIndex > 0) {
        setSelectedCategory(categories[currentIndex - 1].id);
      }
    } else {
      if (currentIndex !== -1 && currentIndex < categories.length - 1) {
        setSelectedCategory(categories[currentIndex + 1].id);
      }
    }
  };

  const swipeContainerRef = useSwipeGesture({
    onSwipeLeft: handleSwipeLeft,
    onSwipeRight: handleSwipeRight,
    threshold: 50,
  });

  const { products, total, loading, hasMore, fetchMoreProducts, isFetchingNextPage } = useProducts(selectedCategory);

  const observer = useRef<IntersectionObserver>();
  const lastProductElementRef = useCallback((node: HTMLDivElement) => {
    if (loading || isFetchingNextPage) return;
    if (observer.current) observer.current.disconnect();
    observer.current = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && hasMore) {
        fetchMoreProducts();
      }
    });
    if (node) observer.current.observe(node);
  }, [loading, hasMore, fetchMoreProducts, isFetchingNextPage]);

  const homeStructuredData = useMemo(() => ({
    '@context': 'https://schema.org',
    '@type': ['CafeOrCoffeeShop', 'Restaurant'],
    '@id': 'https://arsiacoffee.ir/#cafe',
    name: 'آرسیا کافه',
    alternateName: ['کافه آرسیا', 'Café Arsia', 'کافه آرسیا جهانشهر کرج'],
    description:
      'آرسیا کافه در جهانشهر کرج؛ منوی آنلاین انواع قهوه تخصصی، اسپرسو، لاته، صبحانه انگلیسی، املت، میان‌وعده، کیک و دسر.',
    url: typeof window !== 'undefined' ? window.location.origin : 'https://arsiacoffee.ir',
    image: ['https://arsiacoffee.ir/cafe-hero.png', 'https://arsiacoffee.ir/icon-512.png'],
    telephone: '+98-26-34475533',
    priceRange: '$$',
    servesCuisine: ['قهوه تخصصی', 'صبحانه', 'املت', 'کیک و دسر', 'نوشیدنی گرم و سرد'],
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'جهانشهر، میدان سپاه، خیابان شهید بهشتی به سمت سه راه گوهردشت، بعد از میدان سپاه، خیابان بوستان',
      addressLocality: 'جهانشهر، کرج',
      addressRegion: 'البرز',
      postalCode: '31498',
      addressCountry: 'IR',
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: 35.8272254,
      longitude: 50.9758073,
    },
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
        opens: '10:00',
        closes: '22:00',
      },
    ],
    sameAs: ['https://instagram.com/arsia.coffee'],
    hasMenu: {
      '@type': 'Menu',
      name: 'منوی دیجیتال آرسیا کافه جهانشهر کرج',
      hasMenuSection: categories.map(cat => ({
        '@type': 'MenuSection',
        name: cat.label,
      })),
    },
  }), [categories]);

  return (
    <PageTransition>
      <SEO
        title="آرسیا کافه | کافه آرسیا جهانشهر کرج - انواع قهوه، صبحانه و املت"
        description="آرسیا کافه (کافه آرسیا) در جهانشهر کرج؛ منوی دیجیتال و سفارش آنلاین انواع قهوه تخصصی، اسپرسو، لاته، صبحانه انگلیسی، املت، کیک و نوشیدنی در محیطی دنج."
        keywords="آرسیا کافه, کافه آرسیا, کافه جهانشهر کرج, کافه کرج, صبحانه جهانشهر کرج, املت جهانشهر, انواع قهوه کرج, میدان سپاه کرج, خیابان بوستان"
        ogType="restaurant"
        ogImage="/cafe-hero.png"
        canonicalUrl={typeof window !== 'undefined' ? `${window.location.origin}/` : 'https://arsiacoffee.ir/'}
        schemaJson={homeStructuredData}
      />
      <div className="flex flex-col">
        {/* Top Header Card */}
        <div 
          className="bg-white dark:bg-dark rounded-b-[32px] pt-7 pb-4 px-6 flex flex-col gap-3 relative shadow-sm dark:shadow-none border-b border-gray-100/40 dark:border-white/5 transition-all duration-300 overflow-hidden"
        >
          <div className="absolute top-0 start-0 w-64 h-64 bg-primary/5 rounded-full -translate-x-1/2 -translate-y-1/2 blur-3xl" />
          
          <div className="flex justify-between items-center gap-2 mb-1 relative z-10">
            {/* Direct Switch to Grid/List Layout Mode */}
            <motion.button 
              onClick={() => setViewMode(prev => prev === 'grid' ? 'list' : 'grid')} 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              whileTap={{ scale: 0.9 }}
              className="p-2 bg-primary text-white rounded-xl shadow-lg shadow-primary/20 hover:shadow-primary/30 border border-white/15 active:scale-90 transition-all flex items-center justify-center shrink-0 cursor-pointer"
              title={viewMode === 'grid' ? t('view_mode_list') : t('view_mode_grid')}
            >
              {viewMode === 'grid' ? <List size={18} strokeWidth={2.5} /> : <LayoutGrid size={18} strokeWidth={2.5} />}
            </motion.button>

            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              whileTap={isTableActive ? { scale: 0.96 } : undefined}
              onClick={() => {
                if (isTableActive) {
                  setIsTableModalOpen(true);
                }
              }}
              className={`group flex items-center backdrop-blur-2xl rounded-[22px] p-1 border shadow-sm transition-all duration-200 min-w-0 ${
                isTableActive 
                  ? 'bg-gray-50 dark:bg-white/[0.05] hover:bg-gray-100/60 dark:hover:bg-white/[0.08] border-gray-100 dark:border-white/10 cursor-pointer active:scale-95' 
                  : 'bg-gray-100/40 dark:bg-white/[0.02] border-gray-200/30 dark:border-white/5 opacity-50 cursor-default'
              }`}
              title={isTableActive ? t('table_badge_title') : 'میز (غیرفعال)'}
            >
              <div className="flex flex-col items-start px-3 min-w-0">
                <span className="text-[7px] text-primary font-black uppercase tracking-[1px] mb-0.5 opacity-80 whitespace-nowrap">
                  {isTableActive ? t('table_badge_title') : 'وضعیت میز'}
                </span>
                <div className="flex items-center gap-1">
                  <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${isTableActive ? 'bg-green-500 animate-pulse' : 'bg-gray-400 dark:bg-white/30'}`}></span>
                  <span className="text-[11px] text-dark dark:text-white font-black truncate">
                    {isTableActive ? `میز ${activeTableNum}` : 'غیرفعال'}
                  </span>
                </div>
              </div>
              <div className={`w-8 h-8 rounded-[16px] flex items-center justify-center text-white shadow-lg transition-transform duration-500 shrink-0 ${
                isTableActive ? 'bg-gradient-to-br from-primary to-[#E89C6A] shadow-primary/20 group-hover:rotate-12' : 'bg-gray-400 dark:bg-white/25 shadow-none'
              }`}>
                <Hash size={14} strokeWidth={3} />
              </div>
            </motion.div>

            <div className="relative shrink-0 flex items-center gap-1.5">
               <button 
                 type="button"
                 onClick={() => navigate('/cafe-info')} 
                 className="p-2 bg-gray-100 dark:bg-white/10 rounded-xl text-dark dark:text-white backdrop-blur-md border border-gray-200 dark:border-white/5 active:scale-90 transition-transform cursor-pointer"
                 title={t('cafe_info_title')}
               >
                 <Info size={18} />
               </button>
            </div>
          </div>

          <div className="text-dark dark:text-white mb-0.5 relative z-10 text-start">
            <h1 className="text-[10px] text-muted font-black tracking-[2px] mb-0.5">{t('app_name')}</h1>
            <p className="text-lg font-black leading-tight">{getGreeting()} {t('greeting_tagline')}</p>
          </div>

          {/* نوار وضعیت کافه */}
          <div className="relative z-10 flex items-center justify-between mt-0.5 pt-2 border-t border-gray-100/40 dark:border-white/5">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${isClosed ? 'bg-amber-400' : 'bg-emerald-400'}`}></span>
                <span className={`relative inline-flex rounded-full h-2 w-2 ${isClosed ? 'bg-amber-500' : 'bg-emerald-500'}`}></span>
              </span>
              <span className="text-[11px] font-black text-dark dark:text-white">
                {isClosed ? t('cafe_closed_status') : t('cafe_open_status')}
              </span>
            </div>
          </div>
        </div>

        {/* Sticky categories bar that remains pinned to top while scrolling */}
        <div className={`sticky top-0 z-50 transition-all duration-300 w-full ${
          isPinned 
            ? 'bg-light-gray/80 dark:bg-dark/85 backdrop-blur-xl shadow-sm border-b border-gray-200/30 dark:border-white/5 py-1.5 px-0' 
            : 'bg-transparent py-4 px-3'
        }`}>
          <div className={`mx-auto w-full transition-all duration-300 overflow-hidden ${
            isPinned 
              ? 'bg-transparent border border-transparent shadow-none rounded-none' 
              : 'bg-white/80 dark:bg-black/25 backdrop-blur-md shadow-sm border border-gray-100/70 dark:border-white/5 rounded-[24px]'
          }`}>
            <CategoryBar 
              selected={selectedCategory} 
              onSelect={(catId) => {
                setSelectedCategory(catId);
                sessionStorage.setItem('arsia_selected_category', catId);
                window.scrollTo(0, 0);
              }} 
              categories={categories} 
              loading={categoriesLoading} 
            />
          </div>
        </div>

        {/* Full Menu Item Grid / List Visualizer */}
        <div ref={swipeContainerRef} className="px-4 pb-4 mt-3 select-none touch-pan-y">
          <div className="flex items-center justify-between mb-3 px-1">
            <h2 className="text-sm font-black text-dark dark:text-white">
              {categories.find(c => c.id === selectedCategory)?.label || t('featured_items')}
            </h2>
            <span className="text-[10px] font-black text-muted dark:text-white/40 bg-white dark:bg-white/5 py-1 px-3 rounded-lg shadow-sm border border-gray-100 dark:border-white/5">
              {total} {t('products_count')}
            </span>
          </div>

          <AnimatePresence mode="wait">
            <motion.div 
              key={selectedCategory}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className={viewMode === 'grid' ? "grid grid-cols-2 gap-2" : "flex flex-col gap-0"}
            >
              {products.map((product, index) => (
                <React.Fragment key={product.id}>
                  <motion.div 
                    ref={index === products.length - 1 ? lastProductElementRef : undefined}
                    initial={{ opacity: 0, y: 20 }} 
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <ProductCard product={product} variant={viewMode} />
                  </motion.div>

                  {/* خط جداکننده به صورت هاله ای از رنگ کشیده شده از یک سمت به سمت دیگر */}
                  {viewMode === 'list' && index < products.length - 1 && (
                    <HaloDivider />
                  )}

                  {viewMode === 'grid' && index % 2 === 1 && index < products.length - 1 && (
                    <div className="col-span-2 w-full">
                      <HaloDivider />
                    </div>
                  )}
                </React.Fragment>
              ))}

              {(categoriesLoading || loading || isFetchingNextPage) && (
                <>
                  {[1, 2, 3, 4].map(i => (
                    <div key={`loading-${i}`} className={viewMode === 'grid' ? "bg-white/70 dark:bg-white/[0.03] p-2.5 rounded-[20px] flex flex-col gap-2 animate-pulse" : "bg-transparent p-2 rounded-[18px] flex flex-row gap-2.5 animate-pulse h-24"}>
                      <div className={viewMode === 'grid' ? "aspect-square w-full rounded-[14px] bg-gray-200/60 dark:bg-white/5" : "w-20 shrink-0 rounded-[14px] bg-gray-200/60 dark:bg-white/5"}></div>
                      <div className="flex-1 flex flex-col justify-center gap-2">
                        <div className="h-3 w-3/4 rounded-full bg-gray-200/60 dark:bg-white/5"></div>
                        <div className="h-2 w-1/2 rounded-full bg-gray-200/40 dark:bg-white/5"></div>
                      </div>
                    </div>
                  ))}
                </>
              )}

              {!categoriesLoading && !hasMore && products.length > 0 && (
                <div className="col-span-full pt-8 pb-2 flex flex-col items-center gap-2 opacity-30 select-none text-center">
                  <div className="w-10 h-px bg-current" />
                  <span className="text-[10px] font-black uppercase tracking-widest">{t('end_of_menu')}</span>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
          
          {!categoriesLoading && !loading && products.length === 0 && (
            <div className="text-center py-20 text-muted italic text-sm font-medium">{t('no_products')}</div>
          )}
        </div>
      </div>

      <TableUnavailableModal 
        isOpen={isTableModalOpen} 
        onClose={() => setIsTableModalOpen(false)} 
      />
    </PageTransition>
  );
};

export default Home;
