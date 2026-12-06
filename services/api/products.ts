import { ApiProduct, ApiProductsResponse, Product } from '../../types';

const API_BASE_URL = 'https://api.arsiacoffee.ir';
const PRODUCTS_WITH_PRICES_URL = `${API_BASE_URL}/api/v1/products/with-prices`;

const resolveImageUrl = (imageUrl: string | null | undefined): string => {
  if (!imageUrl) return '';
  if (imageUrl.startsWith('http://') || imageUrl.startsWith('https://')) {
    return imageUrl;
  }
  return `${API_BASE_URL}${imageUrl.startsWith('/') ? '' : '/'}${imageUrl}`;
};

const extractPrice = (rawPrice: ApiProduct['price']): number | null => {
  if (typeof rawPrice === 'number' && Number.isFinite(rawPrice)) {
    return rawPrice;
  }
  if (
    rawPrice !== null &&
    typeof rawPrice === 'object' &&
    typeof rawPrice.price === 'number' &&
    Number.isFinite(rawPrice.price)
  ) {
    return rawPrice.price;
  }
  return null;
};

const mapApiProductToProduct = (item: ApiProduct): Product => {
  const categoryIds = Array.isArray(item.category_ids) ? item.category_ids : [];
  const primaryCategory = categoryIds.length > 0 ? String(categoryIds[0]) : '';
  const price = extractPrice(item.price);

  return {
    id: String(item.id),
    code: item.code,
    name: item.name,
    subName: item.description || '',
    description: item.description || '',
    price,
    rating: 4.8,
    image: resolveImageUrl(item.image_url),
    category: primaryCategory,
    categoryIds,
    volume: '',
    isAvailable: price !== null,
  };
};

export interface PaginatedProductsResult {
  items: Product[];
  total: number;
  page: number;
  pageSize: number;
}

export const fetchProducts = async (
  category?: string,
  page = 1,
  pageSize = 20
): Promise<PaginatedProductsResult> => {
  const params = new URLSearchParams({
    page: String(page),
    page_size: String(pageSize),
  });

  if (category) {
    params.set('category_id', category);
  }

  const response = await fetch(`${PRODUCTS_WITH_PRICES_URL}?${params.toString()}`, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`خطا در دریافت محصولات (${response.status})`);
  }

  const data: ApiProductsResponse = await response.json();
  const rawItems = Array.isArray(data?.items) ? data.items : [];

  const filteredItems = category
    ? rawItems.filter(
        (item) =>
          Array.isArray(item.category_ids) &&
          item.category_ids.includes(Number(category))
      )
    : rawItems;

  return {
    items: filteredItems.map(mapApiProductToProduct),
    total: typeof data?.total === 'number' ? data.total : filteredItems.length,
    page: typeof data?.page === 'number' ? data.page : page,
    pageSize: typeof data?.page_size === 'number' ? data.page_size : pageSize,
  };
};

export const fetchProductById = async (id: string): Promise<Product> => {
  // Search paginated with-prices endpoint so price (and null disabled status) is accurate
  const pageSize = 100;
  let page = 1;
  let total = Infinity;

  while ((page - 1) * pageSize < total) {
    const params = new URLSearchParams({
      page: String(page),
      page_size: String(pageSize),
    });

    const response = await fetch(`${PRODUCTS_WITH_PRICES_URL}?${params.toString()}`, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`خطا در دریافت اطلاعات محصول (${response.status})`);
    }

    const data: ApiProductsResponse = await response.json();
    const rawItems = Array.isArray(data?.items) ? data.items : [];
    total = typeof data?.total === 'number' ? data.total : rawItems.length;

    const match = rawItems.find((item) => String(item.id) === String(id));
    if (match) {
      return mapApiProductToProduct(match);
    }

    if (rawItems.length < pageSize) {
      break;
    }
    page += 1;
  }

  throw new Error(`محصول با کد ${id} یافت نشد`);
};

export const fetchRelatedProducts = async (
  productId: string,
  category?: string,
  limit = 5
): Promise<Product[]> => {
  const result = await fetchProducts(category, 1, 20);
  return result.items.filter((p) => p.id !== String(productId)).slice(0, limit);
};
