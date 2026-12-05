import { promises as fs } from 'fs';
import path from 'path';
import { randomUUID } from 'crypto';
import {
  ProductCategory,
  SectionContent,
  StoreBanner,
  StoreCollection,
  StoreData,
  StoreProduct,
  StoreSection,
  StoreSettings,
} from '@/types/store';
import { initialStoreData } from '@/data/initialStoreData';
import { isSupabaseConfigured, supabaseAdmin } from '@/lib/supabase';

const DATA_DIR = path.join(process.cwd(), 'data');
const STORE_FILE = path.join(DATA_DIR, 'store.json');
export const UPLOAD_DIR = path.join(DATA_DIR, 'uploads');

let writeLock: Promise<unknown> = Promise.resolve();

function serialized<T>(task: () => Promise<T>): Promise<T> {
  const next = writeLock.then(task, task);
  writeLock = next.catch(() => undefined);
  return next;
}

function normalizeStoreData(parsed: Partial<StoreData>): StoreData {
  return {
    settings: {
      ...initialStoreData.settings,
      ...(parsed.settings || {}),
    },
    sections:
      Array.isArray(parsed.sections) && parsed.sections.length > 0
        ? parsed.sections
        : initialStoreData.sections,
    categories: Array.isArray(parsed.categories) ? parsed.categories : initialStoreData.categories,
    products: Array.isArray(parsed.products) ? parsed.products : initialStoreData.products,
    banners: Array.isArray(parsed.banners) ? parsed.banners : initialStoreData.banners,
    collections: Array.isArray(parsed.collections) ? parsed.collections : initialStoreData.collections,
  };
}

export async function readStoreData(): Promise<StoreData> {
  if (isSupabaseConfigured && supabaseAdmin) {
    try {
      const { data: row, error } = await supabaseAdmin
        .from('store_state')
        .select('data')
        .eq('id', 'main')
        .maybeSingle();

      if (!error && row?.data) {
        return normalizeStoreData(row.data as Partial<StoreData>);
      }

      // Seed initial data on first Supabase run
      let seed = initialStoreData;
      try {
        const raw = await fs.readFile(STORE_FILE, 'utf8');
        seed = normalizeStoreData(JSON.parse(raw) as Partial<StoreData>);
      } catch {
        // ignore if no local file
      }
      await saveStoreData(seed);
      return seed;
    } catch {
      return initialStoreData;
    }
  }

  try {
    const raw = await fs.readFile(STORE_FILE, 'utf8');
    return normalizeStoreData(JSON.parse(raw) as Partial<StoreData>);
  } catch {
    await saveStoreData(initialStoreData);
    return initialStoreData;
  }
}

export async function saveStoreData(data: StoreData): Promise<void> {
  if (isSupabaseConfigured && supabaseAdmin) {
    const { error } = await supabaseAdmin.from('store_state').upsert(
      {
        id: 'main',
        data,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'id' }
    );
    if (error) {
      throw new StoreError(`Error guardando en Supabase: ${error.message}`);
    }
    return;
  }

  await fs.mkdir(DATA_DIR, { recursive: true });
  const tmp = `${STORE_FILE}.${process.pid}.${Date.now()}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(data, null, 2), 'utf8');
  await fs.rename(tmp, STORE_FILE);
}

export function mutateStore<T>(mutator: (current: StoreData) => T): Promise<T> {
  return serialized(async () => {
    const current = await readStoreData();
    const result = mutator(current);
    await saveStoreData(current);
    return result;
  });
}

// Obtener datos para la vista pública (solo categorías y productos activos, secciones y sliders activos ordenados)
export async function getPublicStoreData(): Promise<StoreData> {
  const data = await readStoreData();
  const activeCategories = [...data.categories]
    .filter((c) => c.active)
    .sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
  const activeCatIds = new Set(activeCategories.map((c) => c.id));

  const activeProducts = data.products
    .filter((p) => p.active && activeCatIds.has(p.categoryId))
    .map((p) => {
      const cat = activeCategories.find((c) => c.id === p.categoryId);
      return {
        ...p,
        categoryName: cat?.name || 'General',
      };
    });

  const activeSections = [...data.sections]
    .filter((s) => s.active)
    .sort((a, b) => a.order - b.order);

  const activeBanners = [...data.banners]
    .filter((b) => b.active)
    .sort((a, b) => (a.order ?? 999) - (b.order ?? 999));

  return {
    settings: data.settings,
    sections: activeSections,
    categories: activeCategories,
    products: activeProducts,
    banners: activeBanners,
    collections: data.collections.filter((col) => col.active),
  };
}

// Helpers de validación
export class StoreError extends Error {}

export function generateId(prefix: string): string {
  return `${prefix}-${randomUUID().slice(0, 8)}`;
}

export function sanitizeText(val: unknown, label: string, max = 250, required = true): string {
  const s = typeof val === 'string' ? val.trim() : '';
  if (required && !s) throw new StoreError(`${label} es requerido`);
  if (s.length > max) throw new StoreError(`${label} excede el máximo de ${max} caracteres`);
  return s;
}

export function sanitizeNumber(val: unknown, label: string, min = 0): number {
  const n = Number(val);
  if (!Number.isFinite(n) || n < min) throw new StoreError(`${label} no es válido`);
  return Math.round(n);
}

export function parseCategoryInput(input: unknown): Omit<ProductCategory, 'id'> {
  const obj = (input ?? {}) as Record<string, unknown>;
  const name = sanitizeText(obj.name, 'Nombre de categoría', 80);
  const description = typeof obj.description === 'string' ? obj.description.trim().slice(0, 300) : '';
  const imageUrl = typeof obj.imageUrl === 'string' ? obj.imageUrl.trim() : '';

  return {
    name,
    description,
    imageUrl,
    active: obj.active !== false,
  };
}

export function parseProductInput(input: unknown, categoryIds: Set<string>): Omit<StoreProduct, 'id'> {
  const obj = (input ?? {}) as Record<string, unknown>;
  const name = sanitizeText(obj.name, 'Nombre del producto', 120);
  const description = typeof obj.description === 'string' ? obj.description.trim().slice(0, 1500) : '';
  const categoryId = String(obj.categoryId || '').trim();

  if (!categoryIds.has(categoryId)) {
    throw new StoreError('Selecciona una categoría válida');
  }

  const price = sanitizeNumber(obj.price, 'Precio', 0);
  const comparePrice = obj.comparePrice ? sanitizeNumber(obj.comparePrice, 'Precio promocional', 0) : undefined;
  const promoEnabled = obj.promoEnabled !== false;
  if (promoEnabled && comparePrice && comparePrice <= price) {
    throw new StoreError('El precio anterior debe ser mayor al precio actual de venta');
  }
  const stock = typeof obj.stock !== 'undefined' ? sanitizeNumber(obj.stock, 'Stock', 0) : 0;

  const thumbnail = typeof obj.thumbnail === 'string' ? obj.thumbnail.trim() : '';
  const images = Array.isArray(obj.images)
    ? (obj.images as unknown[]).map(String).filter(Boolean)
    : thumbnail
    ? [thumbnail]
    : [];

  const rawColors = Array.isArray(obj.colors) ? (obj.colors as unknown[]).map(String).filter(Boolean) : [];
  const rawVariants = Array.isArray(obj.variants) ? (obj.variants as unknown[]).map(String).filter(Boolean) : [];

  return {
    name,
    description,
    categoryId,
    price,
    comparePrice,
    promoEnabled,
    stock,
    thumbnail: thumbnail || images[0] || '',
    images: images.length > 0 ? images : thumbnail ? [thumbnail] : [],
    colors: rawColors.map((c) => c.trim()),
    variants: rawVariants.map((v) => v.trim()),
    featured: Boolean(obj.featured),
    isNew: Boolean(obj.isNew),
    active: obj.active !== false,
    createdAt: typeof obj.createdAt === 'string' ? obj.createdAt : new Date().toISOString(),
  };
}

export function parseSectionInput(input: unknown): Partial<StoreSection> {
  const obj = (input ?? {}) as Record<string, unknown>;
  const title = typeof obj.title === 'string' ? obj.title.trim() : '';
  const subtitle = typeof obj.subtitle === 'string' ? obj.subtitle.trim() : '';
  const active = typeof obj.active === 'boolean' ? obj.active : true;
  const order = typeof obj.order === 'number' ? obj.order : 1;
  const content = (obj.content && typeof obj.content === 'object' ? obj.content : {}) as SectionContent;

  return {
    title,
    subtitle,
    active,
    order,
    content,
  };
}
