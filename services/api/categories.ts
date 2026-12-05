import { ApiCategory, Category } from '../../types';

const CATEGORIES_API_URL = 'https://api.arsiacoffee.ir/api/v1/categories?take=100';

const getCategoryIcon = (name: string): string => {
  if (name.includes('قهوه گرم')) return 'Coffee';
  if (name.includes('قهوه سرد')) return 'Snowflake';
  if (name.includes('میلک شیک') || name.includes('شیک')) return 'CupSoda';
  if (name.includes('نوشیدنی گرم')) return 'Flame';
  if (name.includes('چای') || name.includes('دمنوش')) return 'Leaf';
  if (name.includes('نوشیدنی سرد')) return 'GlassWater';
  if (name.includes('کیک') || name.includes('دسر')) return 'CakeSlice';
  if (name.includes('میان وعده') || name.includes('صبحانه')) return 'Croissant';
  return 'Coffee';
};

export const fetchCategories = async (): Promise<Category[]> => {
  const response = await fetch(CATEGORIES_API_URL, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`خطا در دریافت دسته‌بندی‌ها (${response.status})`);
  }

  const rawData: ApiCategory[] | { data?: ApiCategory[] } = await response.json();
  const list: ApiCategory[] = Array.isArray(rawData)
    ? rawData
    : Array.isArray(rawData?.data)
      ? rawData.data
      : [];

  return list
    .filter((item) => item.is_active)
    .sort((a, b) => (a.priority ?? 0) - (b.priority ?? 0))
    .map((item) => ({
      id: String(item.id),
      apiId: item.id,
      name: item.name,
      label: item.name,
      slug: item.slug,
      priority: item.priority,
      is_active: item.is_active,
      icon: getCategoryIcon(item.name),
    }));
};
