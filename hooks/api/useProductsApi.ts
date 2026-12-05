import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { fetchProducts, fetchProductById, fetchRelatedProducts } from '../../services/api/products';

const PAGE_SIZE = 20;

export const useProducts = (category?: string) => {
  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    isError,
  } = useInfiniteQuery({
    queryKey: ['products', category],
    queryFn: ({ pageParam = 1 }) => fetchProducts(category, pageParam, PAGE_SIZE),
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) => {
      const loadedCount = allPages.reduce((sum, p) => sum + p.items.length, 0);
      return loadedCount < lastPage.total ? allPages.length + 1 : undefined;
    },
    enabled: Boolean(category),
  });

  const products = data?.pages.flatMap((page) => page.items) || [];
  const total = data?.pages[0]?.total ?? products.length;

  return { 
    products,
    total,
    loading: isLoading, 
    error: isError ? 'خطا در دریافت اطلاعات از سرور' : null, 
    hasMore: hasNextPage, 
    fetchMoreProducts: fetchNextPage,
    isFetchingNextPage
  };
};

export const useProduct = (id?: string) => {
  return useQuery({
    queryKey: ['product', id],
    queryFn: () => {
      if (!id) throw new Error('کد محصول الزامی است');
      return fetchProductById(id);
    },
    enabled: !!id,
  });
};

export const useRelatedProducts = (id?: string, category?: string) => {
  return useQuery({
    queryKey: ['related-products', id, category],
    queryFn: () => {
      if (!id) throw new Error('کد محصول الزامی است');
      return fetchRelatedProducts(id, category);
    },
    enabled: !!id,
  });
};
