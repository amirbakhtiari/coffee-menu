
import React, { useState, useRef, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { LayoutGrid, List } from 'lucide-react';
import CategoryBar from '../components/CategoryBar';
import ProductCard from '../components/ProductCard';
import { useProducts } from '../hooks/api/useProductsApi';
import { useCategories } from '../hooks/api/useCategoriesApi';
import PageTransition from '../components/PageTransition';
import { motion, AnimatePresence } from 'framer-motion';
import { useSwipeGesture } from '../hooks/useSwipeGesture';

import HaloDivider from '../components/HaloDivider';
import AppBar from '../components/AppBar';

const Menu: React.FC = () => {
  const navigate = useNavigate();
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  
  const { data: categories = [], isLoading: categoriesLoading } = useCategories();

  useEffect(() => {
    if (categories.length > 0 && (!selectedCategory || !categories.some(c => c.id === selectedCategory))) {
      setSelectedCategory(categories[0].id);
    }
  }, [categories, selectedCategory]);

  // Scroll to safety boundary when category changes to prevent the top AppBar from suddenly sliding down
  useEffect(() => {
    if (!selectedCategory) return;
    if (window.scrollY > 100) {
      window.scrollTo(0, 100);
    } else {
      window.scrollTo(0, 0);
    }
  }, [selectedCategory]);

  // Swipe to change categories in RTL:
  // Swipe Left -> Next Category (Index + 1)
  // Swipe Right -> Previous Category (Index - 1)
  const handleSwipeLeft = () => {
    if (!categories || categories.length === 0) return;
    const currentIndex = categories.findIndex(c => c.id === selectedCategory);
    if (currentIndex !== -1 && currentIndex < categories.length - 1) {
      setSelectedCategory(categories[currentIndex + 1].id);
    }
  };

  const handleSwipeRight = () => {
    if (!categories || categories.length === 0) return;
    const currentIndex = categories.findIndex(c => c.id === selectedCategory);
    if (currentIndex > 0) {
      setSelectedCategory(categories[currentIndex - 1].id);
    }
  };

  const swipeContainerRef = useSwipeGesture({
    onSwipeLeft: handleSwipeLeft,
    onSwipeRight: handleSwipeRight,
    threshold: 50,
  });

  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const { products, loading, hasMore, fetchMoreProducts, isFetchingNextPage } = useProducts(selectedCategory);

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

  return (
    <PageTransition>
      <div className="px-6 pb-4 min-h-screen bg-light-gray dark:bg-dark flex flex-col transition-colors">
        <div className="pt-12 pb-4 -mx-6 px-6 mb-2 bg-light-gray dark:bg-dark transition-colors">
          <AppBar 
            title="منوی کامل" 
            subtitle="انتخاب از میان بهترین‌های کافه آرسیا"
            onBack={() => navigate('/')}
            rightAction={
              <button 
                onClick={() => setViewMode(prev => prev === 'grid' ? 'list' : 'grid')}
                className="w-10 h-10 bg-white dark:bg-black/40 rounded-xl shadow-sm border border-gray-50 dark:border-white/5 flex items-center justify-center text-dark dark:text-white active:scale-90 transition-transform"
              >
                {viewMode === 'grid' ? <List size={20} /> : <LayoutGrid size={20} />}
              </button>
            }
          />
        </div>

        <div className="sticky top-0 z-50 bg-light-gray/95 dark:bg-dark/95 backdrop-blur-md -mx-6 mb-4 overflow-hidden">
          <CategoryBar 
            selected={selectedCategory} 
            onSelect={setSelectedCategory} 
            categories={categories}
            loading={categoriesLoading}
          />
        </div>

        <div ref={swipeContainerRef} className="flex-1 select-none touch-pan-y">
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
                <div className="col-span-full pt-8 pb-2 flex flex-col items-center gap-2 opacity-30 select-none">
                  <div className="w-10 h-px bg-current" />
                  <span className="text-[10px] font-black uppercase tracking-widest">پایان منو</span>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
        
        {!categoriesLoading && !loading && products.length === 0 && (
          <div className="text-center py-20 text-muted italic text-sm font-medium">محصولی در این دسته‌بندی یافت نشد.</div>
        )}
      </div>
    </PageTransition>
  );
};

export default Menu;
