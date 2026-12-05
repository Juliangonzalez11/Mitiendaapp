'use client';

import React, { useRef, useState } from 'react';
import {
  LayoutDashboard,
  Package,
  Layers,
  Image as ImageIcon,
  SlidersHorizontal,
  Settings as SettingsIcon,
  Plus,
  Pencil,
  Trash2,
  Copy,
  Eye,
  EyeOff,
  Star,
  ArrowUp,
  ArrowDown,
  X,
  Upload,
  Loader2,
  Search,
  ExternalLink,
  MessageCircle,
  Check,
  Images,
  Type,
} from 'lucide-react';
import {
  ProductCategory,
  SectionContent,
  SectionSlide,
  SectionType,
  StoreBanner,
  StoreData,
  StoreProduct,
  StoreSection,
  StoreSettings,
  formatCurrency,
} from '@/types/store';
import { resolveColorHex } from '@/lib/colorMap';
import { SECTION_COLOR_PRESETS } from '@/lib/sectionTheme';
import { isValidWhatsAppPhone } from '@/lib/whatsappOrder';

type AdminModule =
  | 'inicio'
  | 'productos'
  | 'sliders'
  | 'categorias'
  | 'personalizar'
  | 'textos'
  | 'configuracion';

type Toast = { type: 'ok' | 'err'; msg: string } | null;

const inputClass =
  'w-full px-3.5 py-2.5 text-xs sm:text-sm bg-[#FFFFFF] border border-[#D4D4D4] rounded-xl text-[#0A0A0A] placeholder-[#404040]/55 focus:outline-none focus:border-[#262626] transition-all';
const labelClass = 'block text-xs font-black text-[#0A0A0A] mb-1.5 uppercase tracking-wide';

const PRESET_COLORS = ['Negro', 'Blanco', 'Azul Rey', 'Azul Marino', 'Rojo', 'Verde', 'Morado'];

const SECTION_TEMPLATES: Record<
  SectionType,
  { label: string; hint: string; name: string; title: string; content: SectionContent }
> = {
  image_carousel: {
    label: 'Slider de imágenes',
    hint: 'Fotos que cambian solas (campañas, lookbook, promos).',
    name: 'Slider de imágenes',
    title: 'GALERÍA',
    content: { slides: [], height: 'md', autoplaySeconds: 5 },
  },
  marquee_strip: {
    label: 'Cinta de texto en movimiento',
    hint: 'Franja negra con mensajes que se desplazan.',
    name: 'Cinta de texto',
    title: 'CINTA',
    content: { marqueeText: 'ENVÍOS A TODO EL PAÍS • PIDE POR WHATSAPP • NUEVOS INGRESOS' },
  },
  featured_products: {
    label: 'Productos destacados',
    hint: 'Fila de productos marcados como destacados.',
    name: 'Productos destacados',
    title: 'PRODUCTOS DESTACADOS',
    content: { limit: 5 },
  },
  new_arrivals: {
    label: 'Nuevos ingresos',
    hint: 'Fila de productos marcados como nuevos.',
    name: 'Nuevos ingresos',
    title: 'NUEVOS INGRESOS',
    content: { limit: 5 },
  },
  editorial_split: {
    label: 'Bloque editorial (foto + texto)',
    hint: 'Como “Nueva Colección”: título, foto o fotos y frase.',
    name: 'Bloque editorial',
    title: 'NUEVA COLECCIÓN',
    content: { badgeText: 'EDICIÓN LIMITADA', btnText: 'VER TODO', btnLink: '#catalogo-completo', autoplaySeconds: 4 },
  },
  collection_banner: {
    label: 'Banner promocional',
    hint: 'Franja grande con título, texto y botón.',
    name: 'Banner promocional',
    title: 'EDICIÓN LIMITADA',
    content: { btnText: 'VER COLECCIÓN', btnLink: '#catalogo-completo' },
  },
  benefits_bar: {
    label: 'Barra de beneficios',
    hint: 'Íconos con envío, seguridad, calidad, etc.',
    name: 'Beneficios',
    title: 'BENEFICIOS',
    content: {
      benefits: [
        { icon: 'truck', title: 'ENVÍO RÁPIDO', description: 'A todo el país' },
        { icon: 'shield', title: 'COMPRA SEGURA', description: 'Con total confianza' },
        { icon: 'message', title: 'PIDE POR WHATSAPP', description: 'Atención directa' },
        { icon: 'leaf', title: 'CALIDAD PREMIUM', description: 'Hecha para durar' },
      ],
    },
  },
  categories_grid: {
    label: 'Categorías con foto',
    hint: 'Tarjetas de todas tus categorías activas.',
    name: 'Categorías',
    title: 'CATEGORÍAS',
    content: {},
  },
  all_products: {
    label: 'Catálogo completo',
    hint: 'Todos los productos con buscador y filtros.',
    name: 'Catálogo completo',
    title: 'TODA LA COLECCIÓN',
    content: {},
  },
  hero_banner: {
    label: 'Portada principal',
    hint: 'Hero grande con nombre gigante.',
    name: 'Portada',
    title: 'HECHAS PARA LOS QUE VAN EN SERIO.',
    content: { btnText: 'COMPRAR AHORA', btnLink: '#catalogo-completo', height: 'lg' },
  },
  direct_catalog_cta: {
    label: 'Botón Catálogo Directo',
    hint: 'Franja limpia y visible con botón directo a /catalogo.',
    name: 'Botón Catálogo Directo',
    title: 'CATÁLOGO DIRECTO',
    content: {
      badgeText: 'ACCESO RÁPIDO',
      btnText: 'CATÁLOGO DIRECTO',
      btnLink: '/catalogo',
    },
  },
};

const ADDABLE_SECTIONS: SectionType[] = [
  'direct_catalog_cta',
  'image_carousel',
  'marquee_strip',
  'featured_products',
  'new_arrivals',
  'editorial_split',
  'collection_banner',
  'benefits_bar',
  'categories_grid',
];
const PRESET_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

async function api<T>(url: string, method: string, body?: unknown): Promise<T> {
  const res = await fetch(url, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401) {
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign('/admin/login');
    throw new Error('Sesión expirada');
  }
  if (!res.ok) throw new Error(data.error ?? 'Error en la operación');
  return data as T;
}

async function uploadImageFile(file: File): Promise<string> {
  const fd = new FormData();
  fd.append('file', file);
  const res = await fetch('/api/admin/upload', { method: 'POST', body: fd });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? 'Error al subir imagen');
  return data.url as string;
}

/* ---------- Subida de Imagen Única ---------- */
function ImageField({
  value,
  onChange,
  label = 'Fotografía / Imagen',
  hint,
}: {
  value: string;
  onChange: (v: string) => void;
  label?: string;
  hint?: string;
}) {
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const upload = async (file: File) => {
    setBusy(true);
    setErr('');
    try {
      const url = await uploadImageFile(file);
      onChange(url);
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
      if (ref.current) ref.current.value = '';
    }
  };

  return (
    <div>
      <label className={labelClass}>{label}</label>
      <div className="flex gap-3 items-center">
        <div className="w-20 h-20 shrink-0 rounded-2xl border border-[#D4D4D4] bg-[#F4F4F4] overflow-hidden flex items-center justify-center p-1.5">
          {value ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={value} alt="" className="w-full h-full object-cover rounded-xl" />
          ) : (
            <ImageIcon className="w-7 h-7 text-[#262626] stroke-[1.5]" />
          )}
        </div>
        <div className="flex-1 space-y-2">
          <input
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="URL de imagen o sube desde tu PC"
            className={inputClass}
          />
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => ref.current?.click()}
              disabled={busy}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-black bg-[#0A0A0A] text-[#FFFFFF] hover:bg-[#262626] rounded-xl disabled:opacity-60 cursor-pointer shadow-xs transition-all"
            >
              {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
              <span>Subir foto</span>
            </button>
            {value && (
              <button
                type="button"
                onClick={() => onChange('')}
                className="px-2.5 py-1.5 text-xs font-bold text-[#E11D48] bg-[#FFF1F2] hover:bg-[#FFE4E6] rounded-xl cursor-pointer"
              >
                Quitar
              </button>
            )}
            {hint && <span className="text-[11px] text-[#404040]">{hint}</span>}
          </div>
          <input
            ref={ref}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/svg+xml"
            className="hidden"
            onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])}
          />
          {err && <p className="text-xs font-bold text-[#E11D48]">{err}</p>}
        </div>
      </div>
    </div>
  );
}

/* ---------- Galería Multi-Imagen para Prendas ---------- */
function MultiImageField({
  images,
  onChange,
  title = 'Galería de Fotos de la Prenda',
  description = 'Sube varias fotos (frente, espalda, detalle) para el slider y zoom ampliado. La primera es la portada.',
}: {
  images: string[];
  onChange: (next: string[]) => void;
  title?: string;
  description?: string;
}) {
  const ref = useRef<HTMLInputElement>(null);
  const [urlInput, setUrlInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setBusy(true);
    setErr('');
    try {
      const uploaded: string[] = [];
      for (const file of Array.from(files)) {
        const url = await uploadImageFile(file);
        uploaded.push(url);
      }
      onChange([...images, ...uploaded]);
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
      if (ref.current) ref.current.value = '';
    }
  };

  const addUrl = () => {
    const clean = urlInput.trim();
    if (!clean) return;
    if (!images.includes(clean)) {
      onChange([...images, clean]);
    }
    setUrlInput('');
  };

  const makePrimary = (idx: number) => {
    if (idx === 0) return;
    const copy = [...images];
    const [picked] = copy.splice(idx, 1);
    onChange([picked, ...copy]);
  };

  const removeAt = (idx: number) => {
    onChange(images.filter((_, i) => i !== idx));
  };

  return (
    <div className="space-y-3 p-4 rounded-2xl bg-[#F4F4F4] border border-[#D4D4D4]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <label className="text-xs font-black text-[#0A0A0A] uppercase tracking-wide flex items-center gap-1.5">
            <Images className="w-4 h-4 text-[#262626]" />
            <span>{title} ({images.length})</span>
          </label>
          <p className="text-[11px] text-[#404040] mt-0.5">{description}</p>
        </div>

        <button
          type="button"
          onClick={() => ref.current?.click()}
          disabled={busy}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-black bg-[#262626] hover:bg-[#000000] text-[#FFFFFF] rounded-xl disabled:opacity-60 cursor-pointer shadow-sm"
        >
          {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
          <span>Subir fotos desde PC</span>
        </button>
        <input
          ref={ref}
          type="file"
          multiple
          accept="image/png,image/jpeg,image/webp,image/svg+xml"
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />
      </div>

      {/* Add image by URL */}
      <div className="flex gap-2">
        <input
          value={urlInput}
          onChange={(e) => setUrlInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addUrl())}
          placeholder="O pega un enlace URL de imagen y presiona Agregar"
          className={inputClass}
        />
        <button
          type="button"
          onClick={addUrl}
          className="px-4 py-2 bg-[#0A0A0A] hover:bg-[#262626] text-[#FFFFFF] rounded-xl text-xs font-black cursor-pointer shrink-0"
        >
          Agregar
        </button>
      </div>

      {err && <p className="text-xs font-bold text-[#E11D48]">{err}</p>}

      {images.length > 0 && (
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5 pt-1">
          {images.map((img, idx) => (
            <div
              key={img + idx}
              className={`relative rounded-xl overflow-hidden bg-[#FFFFFF] border-2 ${
                idx === 0 ? 'border-[#262626]' : 'border-[#E5E5E5]'
              }`}
            >
              <div className="aspect-square w-full overflow-hidden bg-[#FFFFFF]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img} alt="" className="w-full h-full object-cover" />
              </div>

              {idx === 0 ? (
                <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-md bg-[#262626] text-[#FFFFFF] text-[9px] font-black uppercase">
                  Portada
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => makePrimary(idx)}
                  className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-md bg-[#0A0A0A]/80 hover:bg-[#262626] text-[#FFFFFF] text-[9px] font-black uppercase cursor-pointer"
                >
                  Hacer portada
                </button>
              )}

              <button
                type="button"
                onClick={() => removeAt(idx)}
                className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-[#E11D48] text-[#FFFFFF] flex items-center justify-center cursor-pointer"
                title="Quitar foto"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ---------- Modal Reutilizable ---------- */
function Modal({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0A0A0A]/75 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-[#FFFFFF] rounded-3xl border border-[#D4D4D4] shadow-2xl text-[#0A0A0A]"
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E5E5E5] sticky top-0 bg-[#FFFFFF] z-10">
          <h3 className="font-black text-base uppercase tracking-tight text-[#0A0A0A]">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-[#0A0A0A] hover:text-[#262626] rounded-xl bg-[#F4F4F4] hover:bg-[#E5E5E5] transition-colors cursor-pointer"
            aria-label="Cerrar modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

/* ---------- Editor de Slides (para sliders de imágenes) ---------- */
function newSlideId() {
  return `slide-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function SlidesEditor({
  slides,
  onChange,
}: {
  slides: SectionSlide[];
  onChange: (next: SectionSlide[]) => void;
}) {
  const bulkRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const update = (id: string, patch: Partial<SectionSlide>) =>
    onChange(slides.map((s) => (s.id === id ? { ...s, ...patch } : s)));

  const move = (idx: number, dir: -1 | 1) => {
    const t = idx + dir;
    if (t < 0 || t >= slides.length) return;
    const copy = [...slides];
    [copy[idx], copy[t]] = [copy[t], copy[idx]];
    onChange(copy);
  };

  const addBlank = () => onChange([...slides, { id: newSlideId(), imageUrl: '' }]);

  const bulkUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setBusy(true);
    setErr('');
    try {
      const added: SectionSlide[] = [];
      for (const f of Array.from(files)) {
        const url = await uploadImageFile(f);
        added.push({ id: newSlideId(), imageUrl: url });
      }
      onChange([...slides, ...added]);
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
      if (bulkRef.current) bulkRef.current.value = '';
    }
  };

  return (
    <div className="space-y-3 p-4 rounded-2xl bg-[#F4F4F4] border border-[#D4D4D4]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-black uppercase tracking-wide flex items-center gap-1.5">
            <Images className="w-4 h-4" />
            <span>Imágenes del slider ({slides.length})</span>
          </p>
          <p className="text-[11px] text-[#404040] mt-0.5">
            Se cambian solas automáticamente. Texto y botón de cada imagen son opcionales.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => bulkRef.current?.click()}
            disabled={busy}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-black bg-[#0A0A0A] hover:bg-[#262626] text-[#FFFFFF] rounded-xl disabled:opacity-60 cursor-pointer"
          >
            {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
            <span>Subir varias fotos</span>
          </button>
          <button
            type="button"
            onClick={addBlank}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-black bg-[#FFFFFF] border border-[#D4D4D4] hover:border-[#0A0A0A] rounded-xl cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Slide vacío</span>
          </button>
        </div>
        <input
          ref={bulkRef}
          type="file"
          multiple
          accept="image/png,image/jpeg,image/webp,image/svg+xml"
          className="hidden"
          onChange={(e) => bulkUpload(e.target.files)}
        />
      </div>

      {err && <p className="text-xs font-bold text-[#E11D48]">{err}</p>}

      <div className="space-y-3">
        {slides.map((s, idx) => (
          <div key={s.id} className="p-3.5 rounded-2xl bg-[#FFFFFF] border border-[#D4D4D4] space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-black uppercase tracking-wider">Slide {idx + 1}</span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => move(idx, -1)}
                  className="p-1.5 rounded-lg bg-[#F4F4F4] disabled:opacity-30 cursor-pointer"
                  title="Subir"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={idx === slides.length - 1}
                  onClick={() => move(idx, 1)}
                  className="p-1.5 rounded-lg bg-[#F4F4F4] disabled:opacity-30 cursor-pointer"
                  title="Bajar"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onChange(slides.filter((x) => x.id !== s.id))}
                  className="p-1.5 rounded-lg bg-[#FFF1F2] text-[#E11D48] cursor-pointer"
                  title="Quitar slide"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <ImageField
              value={s.imageUrl}
              onChange={(v) => update(s.id, { imageUrl: v })}
              label="Imagen"
              hint="Horizontal, mínimo 1600px de ancho."
            />
            <ImageField
              value={s.mobileImageUrl || ''}
              onChange={(v) => update(s.id, { mobileImageUrl: v })}
              label="Imagen para celular (opcional)"
              hint="Vertical o cuadrada."
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                value={s.title || ''}
                onChange={(e) => update(s.id, { title: e.target.value })}
                placeholder="Título (opcional)"
                className={inputClass}
              />
              <input
                value={s.subtitle || ''}
                onChange={(e) => update(s.id, { subtitle: e.target.value })}
                placeholder="Subtítulo (opcional)"
                className={inputClass}
              />
              <input
                value={s.btnText || ''}
                onChange={(e) => update(s.id, { btnText: e.target.value })}
                placeholder="Texto del botón (opcional)"
                className={inputClass}
              />
              <input
                value={s.btnLink || ''}
                onChange={(e) => update(s.id, { btnLink: e.target.value })}
                placeholder="Enlace: #catalogo-completo"
                className={inputClass}
              />
            </div>
          </div>
        ))}

        {slides.length === 0 && (
          <p className="text-xs text-[#404040] text-center py-4">
            Aún no hay imágenes. Usa “Subir varias fotos” para crear el slider en segundos.
          </p>
        )}
      </div>
    </div>
  );
}

/* ---------- Formulario de Sección (CMS Editor) ---------- */
function SectionForm({
  initial,
  onSave,
  onClose,
}: {
  initial: StoreSection;
  onSave: (s: StoreSection) => Promise<void>;
  onClose: () => void;
}) {
  const c0 = initial.content || {};
  const [title, setTitle] = useState(initial.title || '');
  const [subtitle, setSubtitle] = useState(initial.subtitle || '');
  const [badgeText, setBadgeText] = useState(c0.badgeText || '');
  const [btnText, setBtnText] = useState(c0.btnText || '');
  const [btnLink, setBtnLink] = useState(c0.btnLink || '');
  const [bgImage, setBgImage] = useState(c0.bgImage || '');
  const [mobileBgImage, setMobileBgImage] = useState(c0.mobileBgImage || '');
  const [editorialText, setEditorialText] = useState(c0.editorialText || '');
  const [editorialImages, setEditorialImages] = useState<string[]>(
    c0.editorialImages && c0.editorialImages.length > 0
      ? c0.editorialImages
      : c0.editorialImage
      ? [c0.editorialImage]
      : []
  );
  const [quoteText, setQuoteText] = useState(c0.quoteText || '');
  const [signatureText, setSignatureText] = useState(c0.signatureText || '');
  const [slides, setSlides] = useState<SectionSlide[]>(c0.slides || []);
  const [autoplay, setAutoplay] = useState(
    String(c0.autoplaySeconds || (initial.type === 'editorial_split' ? 4 : initial.type === 'hero_banner' ? 6 : 5))
  );
  const [height, setHeight] = useState<NonNullable<SectionContent['height']>>(c0.height || 'md');
  const [align, setAlign] = useState<NonNullable<SectionContent['align']>>(c0.align || 'left');
  const [marqueeText, setMarqueeText] = useState(c0.marqueeText || '');
  const [limit, setLimit] = useState(String(c0.limit || 5));
  const [benefits, setBenefits] = useState(c0.benefits || []);
  const [bgColor, setBgColor] = useState(c0.bgColor || '');
  const [active, setActive] = useState(initial.active);
  const [saving, setSaving] = useState(false);

  const t = initial.type;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const content: SectionContent = { ...initial.content };

      if (t === 'hero_banner' || t === 'collection_banner') {
        Object.assign(content, { badgeText, btnText, btnLink, bgImage, mobileBgImage });
      }
      if (t === 'direct_catalog_cta') {
        Object.assign(content, { badgeText, btnText, btnLink });
      }
      if (t === 'hero_banner') {
        Object.assign(content, { height, align, autoplaySeconds: Number(autoplay) || 6 });
      }
      if (t === 'editorial_split') {
        Object.assign(content, {
          badgeText,
          btnText,
          btnLink,
          editorialText,
          quoteText,
          signatureText,
          editorialImages,
          editorialImage: editorialImages[0] || '',
          autoplaySeconds: Number(autoplay) || 4,
        });
      }
      if (t === 'image_carousel') {
        Object.assign(content, { slides, height, autoplaySeconds: Number(autoplay) || 5 });
      }
      if (t === 'marquee_strip') {
        Object.assign(content, { marqueeText });
      }
      if (t === 'featured_products' || t === 'new_arrivals') {
        Object.assign(content, { limit: Math.min(12, Math.max(1, Number(limit) || 5)) });
      }
      if (t === 'benefits_bar') {
        Object.assign(content, { benefits });
      }

      if (t !== 'hero_banner') {
        content.bgColor = bgColor;
      }

      await onSave({ ...initial, title, subtitle, active, content });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const showTitleFields = t !== 'marquee_strip';

  return (
    <form onSubmit={submit} className="space-y-4 text-[#0A0A0A]">
      {t !== 'hero_banner' && (
        <div className="p-3.5 rounded-2xl bg-[#F8F8F8] border border-[#E5E5E5] space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <label className="text-xs font-black text-[#0A0A0A] uppercase tracking-wide">
              Color de fondo de esta sección
            </label>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold text-[#404040]">
                {SECTION_COLOR_PRESETS.find((p) => p.hex === bgColor)?.label || (bgColor ? bgColor : 'Por defecto')}
              </span>
              <input
                type="color"
                value={bgColor || '#FFFFFF'}
                onChange={(e) => setBgColor(e.target.value)}
                title="Elegir color personalizado"
                className="w-7 h-7 rounded-lg border border-[#D4D4D4] cursor-pointer bg-transparent p-0"
              />
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {SECTION_COLOR_PRESETS.map((preset) => {
              const selected = (bgColor || '') === preset.hex;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => setBgColor(preset.hex)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-[11px] font-bold border transition-all cursor-pointer ${
                    selected
                      ? 'border-[#0A0A0A] ring-2 ring-[#0A0A0A]/20 bg-[#FFFFFF] text-[#0A0A0A]'
                      : 'border-[#D4D4D4] bg-[#FFFFFF] text-[#404040] hover:border-[#0A0A0A]'
                  }`}
                >
                  <span
                    className="w-3.5 h-3.5 rounded-full border border-[#0A0A0A]/25 shrink-0"
                    style={{
                      background: preset.hex
                        ? preset.hex
                        : 'linear-gradient(135deg, #FFFFFF 50%, #E5E5E5 50%)',
                    }}
                  />
                  <span>{preset.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {showTitleFields && (
        <>
          <div>
            <label className={labelClass}>Título de la sección</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className={inputClass}
              placeholder="Ej: PRODUCTOS DESTACADOS"
            />
          </div>

          <div>
            <label className={labelClass}>Subtítulo o descripción</label>
            <textarea
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              rows={2}
              className={inputClass}
            />
          </div>
        </>
      )}

      {t === 'hero_banner' && (
        <>
          <div className="p-3.5 rounded-2xl bg-[#F4F4F4] border border-[#D4D4D4] text-xs text-[#171717] font-semibold">
            Para tener varias fotos que cambian solas en la portada, créalas en la pestaña{' '}
            <span className="font-black">Sliders</span>. Aquí defines el estilo general.
          </div>

          <div>
            <label className={labelClass}>Etiqueta superior</label>
            <input value={badgeText} onChange={(e) => setBadgeText(e.target.value)} className={inputClass} />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Texto del botón</label>
              <input value={btnText} onChange={(e) => setBtnText(e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Enlace del botón</label>
              <input value={btnLink} onChange={(e) => setBtnLink(e.target.value)} className={inputClass} />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className={labelClass}>Altura</label>
              <select
                value={height}
                onChange={(e) => setHeight(e.target.value as typeof height)}
                className={inputClass}
              >
                <option value="sm">Baja</option>
                <option value="md">Media</option>
                <option value="lg">Alta (recomendada)</option>
                <option value="full">Pantalla completa</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>Texto en</label>
              <select
                value={align}
                onChange={(e) => setAlign(e.target.value as typeof align)}
                className={inputClass}
              >
                <option value="left">Izquierda</option>
                <option value="center">Centro</option>
                <option value="right">Derecha</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>Cambio auto (seg)</label>
              <input
                type="number"
                min={2}
                max={30}
                value={autoplay}
                onChange={(e) => setAutoplay(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          <ImageField
            value={bgImage}
            onChange={setBgImage}
            label="Imagen de fondo (si no usas sliders)"
          />
          <ImageField value={mobileBgImage} onChange={setMobileBgImage} label="Imagen para celular (opcional)" />
        </>
      )}

      {t === 'collection_banner' && (
        <>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Texto del botón</label>
              <input value={btnText} onChange={(e) => setBtnText(e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Enlace del botón</label>
              <input value={btnLink} onChange={(e) => setBtnLink(e.target.value)} className={inputClass} />
            </div>
          </div>
          <ImageField value={bgImage} onChange={setBgImage} label="Imagen de fondo" />
        </>
      )}

      {t === 'direct_catalog_cta' && (
        <>
          <div>
            <label className={labelClass}>Etiqueta superior</label>
            <input value={badgeText} onChange={(e) => setBadgeText(e.target.value)} className={inputClass} placeholder="ACCESO RÁPIDO" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Texto del botón</label>
              <input value={btnText} onChange={(e) => setBtnText(e.target.value)} className={inputClass} placeholder="CATÁLOGO DIRECTO" />
            </div>
            <div>
              <label className={labelClass}>Enlace del botón</label>
              <input value={btnLink} onChange={(e) => setBtnLink(e.target.value)} className={inputClass} placeholder="/catalogo" />
            </div>
          </div>
        </>
      )}

      {t === 'editorial_split' && (
        <>
          <div>
            <label className={labelClass}>Etiqueta superior</label>
            <input value={badgeText} onChange={(e) => setBadgeText(e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Párrafo</label>
            <textarea
              value={editorialText}
              onChange={(e) => setEditorialText(e.target.value)}
              rows={3}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Frase lateral (separa con puntos)</label>
            <input
              value={quoteText}
              onChange={(e) => setQuoteText(e.target.value)}
              className={inputClass}
              placeholder="ACTITUD REAL. SILUETA MODERNA. CALIDAD QUE DURA."
            />
          </div>

          <div>
            <label className={labelClass}>Firma cursiva lateral (opcional, por defecto usa el nombre de la tienda)</label>
            <input
              value={signatureText}
              onChange={(e) => setSignatureText(e.target.value)}
              className={inputClass}
              placeholder="Kong sttyles"
            />
          </div>

          <MultiImageField
            images={editorialImages}
            onChange={setEditorialImages}
            title="Fotos del centro (Nueva Colección)"
            description="Sube 2 o más fotos y cambian solas con transición suave. Tiempo de cambio: campo “Cambio (seg)”, recomendado 4."
          />
          <p className="text-[11px] text-[#404040] -mt-2">
            Con una sola foto se queda fija; con varias, rotan automáticamente.
          </p>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className={labelClass}>Texto botón</label>
              <input value={btnText} onChange={(e) => setBtnText(e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Enlace botón</label>
              <input value={btnLink} onChange={(e) => setBtnLink(e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Cambio (seg)</label>
              <input
                type="number"
                min={2}
                max={30}
                value={autoplay}
                onChange={(e) => setAutoplay(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>
        </>
      )}

      {t === 'image_carousel' && (
        <>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Altura del slider</label>
              <select
                value={height}
                onChange={(e) => setHeight(e.target.value as typeof height)}
                className={inputClass}
              >
                <option value="sm">Baja</option>
                <option value="md">Media</option>
                <option value="lg">Alta</option>
                <option value="full">Pantalla completa</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>Cambio automático (seg)</label>
              <input
                type="number"
                min={2}
                max={30}
                value={autoplay}
                onChange={(e) => setAutoplay(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>
          <SlidesEditor slides={slides} onChange={setSlides} />
        </>
      )}

      {t === 'marquee_strip' && (
        <div>
          <label className={labelClass}>Texto de la cinta (separa con •)</label>
          <textarea
            value={marqueeText}
            onChange={(e) => setMarqueeText(e.target.value)}
            rows={2}
            className={inputClass}
            placeholder="KONG STTYLES • NUEVA COLECCIÓN • ENVÍOS A TODO EL PAÍS"
          />
        </div>
      )}

      {(t === 'featured_products' || t === 'new_arrivals') && (
        <div className="max-w-[200px]">
          <label className={labelClass}>Cantidad de productos</label>
          <input
            type="number"
            min={1}
            max={12}
            value={limit}
            onChange={(e) => setLimit(e.target.value)}
            className={inputClass}
          />
        </div>
      )}

      {t === 'benefits_bar' && (
        <div className="space-y-2.5">
          <label className={labelClass}>Beneficios</label>
          {benefits.map((b, i) => (
            <div key={i} className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                value={b.title}
                onChange={(e) =>
                  setBenefits(benefits.map((x, k) => (k === i ? { ...x, title: e.target.value } : x)))
                }
                placeholder="Título"
                className={inputClass}
              />
              <input
                value={b.description}
                onChange={(e) =>
                  setBenefits(benefits.map((x, k) => (k === i ? { ...x, description: e.target.value } : x)))
                }
                placeholder="Descripción"
                className={inputClass}
              />
            </div>
          ))}
        </div>
      )}

      <label className="flex items-center gap-2 text-xs font-black cursor-pointer pt-2">
        <input
          type="checkbox"
          checked={active}
          onChange={(e) => setActive(e.target.checked)}
          className="accent-[#0A0A0A] w-4 h-4 rounded"
        />
        <span>Sección visible en la tienda</span>
      </label>

      <div className="flex justify-end gap-2 pt-4 border-t border-[#E5E5E5]">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 text-xs sm:text-sm font-bold text-[#404040] hover:text-[#0A0A0A] rounded-xl cursor-pointer"
        >
          Cancelar
        </button>
        <button
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-black bg-[#0A0A0A] text-[#FFFFFF] hover:bg-[#262626] rounded-xl shadow-sm disabled:opacity-60 cursor-pointer"
        >
          {saving && <Loader2 className="w-4 h-4 animate-spin" />}
          <span>Guardar sección</span>
        </button>
      </div>
    </form>
  );
}


/* ---------- Formulario de Producto (Multi-Foto + Presets Rápidos) ---------- */
function ProductForm({
  initial,
  categories,
  defaultPromoIncrement = 35000,
  currencySymbol = '$',
  onSave,
  onClose,
}: {
  initial: StoreProduct | null;
  categories: ProductCategory[];
  defaultPromoIncrement?: number;
  currencySymbol?: string;
  onSave: (p: Omit<StoreProduct, 'id'>, id?: string) => Promise<void>;
  onClose: () => void;
}) {
  const initialImages = initial
    ? Array.from(new Set([initial.thumbnail, ...(initial.images || [])].filter(Boolean)))
    : [];

  const [name, setName] = useState(initial?.name ?? '');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [categoryId, setCategoryId] = useState(initial?.categoryId ?? categories[0]?.id ?? '');
  const [price, setPrice] = useState(initial ? String(initial.price) : '85000');
  const [comparePrice, setComparePrice] = useState(
    initial?.comparePrice ? String(initial.comparePrice) : ''
  );
  const [promoEnabled, setPromoEnabled] = useState<boolean>(initial?.promoEnabled ?? true);
  const [autoPromo, setAutoPromo] = useState<boolean>(false);
  const [stock, setStock] = useState(initial ? String(initial.stock) : '15');
  const [images, setImages] = useState<string[]>(initialImages);

  const [colors, setColors] = useState<string[]>(initial?.colors ?? ['Negro', 'Blanco']);
  const [colorInput, setColorInput] = useState('');

  const [variants, setVariants] = useState<string[]>(initial?.variants ?? ['S', 'M', 'L', 'XL']);
  const [variantInput, setVariantInput] = useState('');

  const [featured, setFeatured] = useState(initial?.featured ?? true);
  const [isNew, setIsNew] = useState(initial?.isNew ?? true);
  const [active, setActive] = useState(initial?.active ?? true);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const toggleColor = (val: string) => {
    if (colors.includes(val)) setColors(colors.filter((x) => x !== val));
    else setColors([...colors, val]);
  };

  const addColor = () => {
    const val = colorInput.trim();
    if (val && !colors.includes(val)) {
      setColors([...colors, val]);
      setColorInput('');
    }
  };

  const toggleVariant = (val: string) => {
    if (variants.includes(val)) setVariants(variants.filter((x) => x !== val));
    else setVariants([...variants, val]);
  };

  const addVariant = () => {
    const val = variantInput.trim();
    if (val && !variants.includes(val)) {
      setVariants([...variants, val]);
      setVariantInput('');
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPrice = Number(price.replace(/[^0-9]/g, ''));
    if (!Number.isFinite(cleanPrice) || cleanPrice < 0) {
      return setError('Ingresa un precio válido');
    }

    const cleanComparePrice = comparePrice
      ? Number(comparePrice.replace(/[^0-9]/g, ''))
      : undefined;

    if (promoEnabled && cleanComparePrice !== undefined && cleanComparePrice <= cleanPrice) {
      return setError('El precio anterior debe ser mayor que el precio actual de venta.');
    }

    if (!categoryId) return setError('Selecciona una categoría');

    setSaving(true);
    setError('');

    try {
      await onSave(
        {
          name,
          description,
          categoryId,
          price: cleanPrice,
          comparePrice: cleanComparePrice,
          promoEnabled,
          stock: Math.max(0, Number(stock) || 0),
          thumbnail: images[0] || '',
          images,
          colors,
          variants,
          featured,
          isNew,
          active,
        },
        initial?.id
      );
    } catch (err) {
      setError((err as Error).message);
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4 text-[#0A0A0A]">
      <div>
        <label className={labelClass}>Nombre de la Prenda / Producto</label>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          className={inputClass}
          placeholder="Ej: Camisa Oversize Kong Black 240g"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className={labelClass}>Categoría</label>
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            required
            className={inputClass}
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className={labelClass}>Unidades en Stock</label>
          <input
            type="number"
            value={stock}
            onChange={(e) => setStock(e.target.value)}
            className={inputClass}
            placeholder="Ej: 20"
          />
        </div>
      </div>

      <div className="p-4 rounded-2xl bg-[#F8F8F8] border border-[#E5E5E5] space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className={labelClass}>Precio de Venta Actual</label>
            <input
              value={price}
              onChange={(e) => {
                const next = e.target.value;
                setPrice(next);
                if (autoPromo) {
                  const num = Number(next.replace(/[^0-9]/g, ''));
                  if (Number.isFinite(num) && num > 0) {
                    setComparePrice(String(num + defaultPromoIncrement));
                  }
                }
              }}
              required
              className={inputClass}
              placeholder="Ej: 85000"
            />
          </div>

          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <label className="block text-xs font-black text-[#0A0A0A] uppercase tracking-wide">
                Precio Anterior
              </label>
              <button
                type="button"
                onClick={() => {
                  const num = Number(price.replace(/[^0-9]/g, ''));
                  if (Number.isFinite(num) && num > 0) {
                    setComparePrice(String(num + defaultPromoIncrement));
                    setPromoEnabled(true);
                  }
                }}
                className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 bg-[#0A0A0A] text-[#FFFFFF] hover:bg-[#262626] rounded-md cursor-pointer"
              >
                Auto (+{formatCurrency(defaultPromoIncrement, currencySymbol)})
              </button>
            </div>
            <input
              value={comparePrice}
              onChange={(e) => {
                setAutoPromo(false);
                setComparePrice(e.target.value);
              }}
              className={inputClass}
              placeholder={`Ej: ${Number(price.replace(/[^0-9]/g, '') || 85000) + defaultPromoIncrement}`}
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <label className="inline-flex items-center gap-2 text-xs font-bold text-[#0A0A0A] cursor-pointer">
            <input
              type="checkbox"
              checked={promoEnabled}
              onChange={(e) => setPromoEnabled(e.target.checked)}
              className="w-4 h-4 accent-[#0A0A0A]"
            />
            <span>Mostrar precio promocional en tienda</span>
          </label>

          <label className="inline-flex items-center gap-2 text-[11px] font-semibold text-[#404040] cursor-pointer">
            <input
              type="checkbox"
              checked={autoPromo}
              onChange={(e) => {
                const checked = e.target.checked;
                setAutoPromo(checked);
                if (checked) {
                  const num = Number(price.replace(/[^0-9]/g, ''));
                  if (Number.isFinite(num) && num > 0) {
                    setComparePrice(String(num + defaultPromoIncrement));
                  }
                }
              }}
              className="w-3.5 h-3.5 accent-[#0A0A0A]"
            />
            <span>Recalcular precio anterior al cambiar precio</span>
          </label>
        </div>

        {(() => {
          const pNum = Number(price.replace(/[^0-9]/g, '')) || 0;
          const cNum = Number(comparePrice.replace(/[^0-9]/g, '')) || 0;
          if (!promoEnabled || !cNum) return null;
          if (cNum <= pNum) {
            return (
              <p className="text-[11px] font-bold text-[#B91C1C]">
                El precio anterior debe ser mayor al precio actual para mostrar oferta.
              </p>
            );
          }
          const diff = cNum - pNum;
          const pct = Math.round((diff / cNum) * 100);
          return (
            <div className="flex items-center justify-between gap-2 text-[11px] bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl px-3 py-2">
              <span className="font-bold text-[#0A0A0A]">
                Vista previa: <span className="font-black">{formatCurrency(pNum, currencySymbol)}</span>{' '}
                <span className="line-through opacity-50">{formatCurrency(cNum, currencySymbol)}</span>
              </span>
              <span className={`font-black ${pct > 65 ? 'text-[#B91C1C]' : 'text-[#059669]'}`}>
                Ahorro {formatCurrency(diff, currencySymbol)} (-{pct}%)
                {pct > 65 ? ' • Descuento muy alto' : ''}
              </span>
            </div>
          );
        })()}
      </div>

      <div>
        <label className={labelClass}>Descripción</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          className={inputClass}
          placeholder="Tela, gramaje, corte, detalles del estampado..."
        />
      </div>

      {/* Galería multi-imagen */}
      <MultiImageField images={images} onChange={setImages} />

      {/* Colores rápidos y personalizados */}
      <div className="space-y-2.5 pt-2 border-t border-[#E5E5E5]">
        <label className={labelClass}>
          Colores Disponibles{' '}
          <span className="font-semibold text-[#262626] lowercase">(opcional)</span>
        </label>

        <div className="flex flex-wrap gap-1.5">
          {PRESET_COLORS.map((preset) => {
            const activePreset = colors.includes(preset);
            return (
              <button
                key={preset}
                type="button"
                onClick={() => toggleColor(preset)}
                className={`px-2.5 py-1.5 rounded-xl text-xs font-bold border transition-all flex items-center gap-1.5 cursor-pointer ${
                  activePreset
                    ? 'bg-[#0A0A0A] text-[#FFFFFF] border-[#0A0A0A]'
                    : 'bg-[#F4F4F4] text-[#0A0A0A] border-[#D4D4D4] hover:border-[#262626]'
                }`}
              >
                <span
                  className="w-3 h-3 rounded-full border border-[#0A0A0A]/30"
                  style={{ backgroundColor: resolveColorHex(preset) }}
                />
                <span>{preset}</span>
              </button>
            );
          })}
        </div>

        <div className="flex gap-2">
          <input
            value={colorInput}
            onChange={(e) => setColorInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addColor())}
            placeholder="Agregar otro color personalizado..."
            className={inputClass}
          />
          <button
            type="button"
            onClick={addColor}
            className="px-4 py-2 bg-[#F4F4F4] hover:bg-[#E5E5E5] border border-[#D4D4D4] text-[#0A0A0A] rounded-xl text-xs font-black cursor-pointer shrink-0"
          >
            + Agregar
          </button>
        </div>

        {colors.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {colors.map((c) => (
              <span
                key={c}
                className="px-2.5 py-1 rounded-lg bg-[#F4F4F4] text-[#0A0A0A] border border-[#D4D4D4] text-xs font-bold flex items-center gap-1.5"
              >
                <span
                  className="w-2.5 h-2.5 rounded-full border border-[#0A0A0A]/30"
                  style={{ backgroundColor: resolveColorHex(c) }}
                />
                <span>{c}</span>
                <button
                  type="button"
                  onClick={() => setColors(colors.filter((x) => x !== c))}
                  className="text-[#E11D48] cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Tallas / Variantes rápidas y personalizadas */}
      <div className="space-y-2.5 pt-2 border-t border-[#E5E5E5]">
        <label className={labelClass}>
          Tallas o Variantes{' '}
          <span className="font-semibold text-[#262626] lowercase">(opcional)</span>
        </label>

        <div className="flex flex-wrap gap-1.5">
          {PRESET_SIZES.map((sz) => {
            const selected = variants.includes(sz);
            return (
              <button
                key={sz}
                type="button"
                onClick={() => toggleVariant(sz)}
                className={`px-3 py-1.5 rounded-xl text-xs font-black border transition-all cursor-pointer ${
                  selected
                    ? 'bg-[#262626] text-[#FFFFFF] border-[#262626]'
                    : 'bg-[#F4F4F4] text-[#0A0A0A] border-[#D4D4D4] hover:border-[#262626]'
                }`}
              >
                {sz}
              </button>
            );
          })}
          {variants.length > 0 && (
            <button
              type="button"
              onClick={() => setVariants([])}
              className="px-2.5 py-1.5 rounded-xl text-[11px] font-bold text-[#E11D48] bg-[#FFF1F2] cursor-pointer"
            >
              Limpiar tallas
            </button>
          )}
        </div>

        <div className="flex gap-2">
          <input
            value={variantInput}
            onChange={(e) => setVariantInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addVariant())}
            placeholder="Otra talla/variante (Ej: Talla Única, 38, 40...)"
            className={inputClass}
          />
          <button
            type="button"
            onClick={addVariant}
            className="px-4 py-2 bg-[#F4F4F4] hover:bg-[#E5E5E5] border border-[#D4D4D4] text-[#0A0A0A] rounded-xl text-xs font-black cursor-pointer shrink-0"
          >
            + Agregar
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-5 pt-3 border-t border-[#E5E5E5]">
        <label className="flex items-center gap-2 text-xs font-black text-[#0A0A0A] cursor-pointer">
          <input
            type="checkbox"
            checked={featured}
            onChange={(e) => setFeatured(e.target.checked)}
            className="accent-[#262626] w-4 h-4 rounded"
          />
          <span>Destacado</span>
        </label>

        <label className="flex items-center gap-2 text-xs font-black text-[#0A0A0A] cursor-pointer">
          <input
            type="checkbox"
            checked={isNew}
            onChange={(e) => setIsNew(e.target.checked)}
            className="accent-[#262626] w-4 h-4 rounded"
          />
          <span>Nuevo Ingreso</span>
        </label>

        <label className="flex items-center gap-2 text-xs font-black text-[#0A0A0A] cursor-pointer">
          <input
            type="checkbox"
            checked={active}
            onChange={(e) => setActive(e.target.checked)}
            className="accent-[#262626] w-4 h-4 rounded"
          />
          <span>Visible en la tienda</span>
        </label>
      </div>

      {error && (
        <p className="text-xs font-bold text-[#E11D48] bg-[#FFF1F2] border border-[#FECDD3] rounded-xl p-3">
          {error}
        </p>
      )}

      <div className="flex justify-end gap-2 pt-4 border-t border-[#E5E5E5]">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 text-xs sm:text-sm font-bold text-[#404040] hover:text-[#0A0A0A] rounded-xl cursor-pointer"
        >
          Cancelar
        </button>
        <button
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-black bg-[#262626] text-[#FFFFFF] hover:bg-[#000000] rounded-xl shadow-sm disabled:opacity-60 cursor-pointer"
        >
          {saving && <Loader2 className="w-4 h-4 animate-spin" />}
          <span>{initial ? 'Guardar Cambios' : 'Publicar Producto'}</span>
        </button>
      </div>
    </form>
  );
}

/* ---------- Formulario de Categoría ---------- */
function CategoryForm({
  initial,
  onSave,
  onClose,
}: {
  initial: ProductCategory | null;
  onSave: (c: Omit<ProductCategory, 'id'>, id?: string) => Promise<void>;
  onClose: () => void;
}) {
  const [name, setName] = useState(initial?.name ?? '');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [imageUrl, setImageUrl] = useState(initial?.imageUrl ?? '');
  const [active, setActive] = useState(initial?.active ?? true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await onSave({ name, description, imageUrl, active }, initial?.id);
    } catch (err) {
      setError((err as Error).message);
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4 text-[#0A0A0A]">
      <div>
        <label className={labelClass}>Nombre de la Categoría</label>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          className={inputClass}
          placeholder="Ej: Camisas, Gorras, Buzos, Pantalones, Tenis, Accesorios"
        />
      </div>

      <div>
        <label className={labelClass}>Descripción (Opcional)</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={2}
          className={inputClass}
          placeholder="Breve descripción que aparecerá en la tarjeta de categoría."
        />
      </div>

      <ImageField
        value={imageUrl}
        onChange={setImageUrl}
        label="Foto de Portada de la Categoría"
        hint="Se mostrará en la sección de categorías de la tienda."
      />

      <label className="flex items-center gap-2 text-xs font-black text-[#0A0A0A] cursor-pointer pt-2">
        <input
          type="checkbox"
          checked={active}
          onChange={(e) => setActive(e.target.checked)}
          className="accent-[#262626] w-4 h-4 rounded"
        />
        <span>Categoría activa (visible y acomodada automáticamente en la tienda)</span>
      </label>

      {error && (
        <p className="text-xs font-bold text-[#E11D48] bg-[#FFF1F2] border border-[#FECDD3] rounded-xl p-3">
          {error}
        </p>
      )}

      <div className="flex justify-end gap-2 pt-4 border-t border-[#E5E5E5]">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 text-xs sm:text-sm font-bold text-[#404040] hover:text-[#0A0A0A] rounded-xl cursor-pointer"
        >
          Cancelar
        </button>
        <button
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-black bg-[#262626] text-[#FFFFFF] hover:bg-[#000000] rounded-xl shadow-sm disabled:opacity-60 cursor-pointer"
        >
          {saving && <Loader2 className="w-4 h-4 animate-spin" />}
          <span>{initial ? 'Guardar Cambios' : 'Crear Categoría'}</span>
        </button>
      </div>
    </form>
  );
}

/* ---------- Formulario de Slide (Slider Principal) ---------- */
function BannerForm({
  initial,
  onSave,
  onClose,
}: {
  initial: StoreBanner | null;
  onSave: (b: Omit<StoreBanner, 'id'>, id?: string) => Promise<void>;
  onClose: () => void;
}) {
  const [badge, setBadge] = useState(initial?.badge ?? 'NUEVA COLECCIÓN');
  const [title, setTitle] = useState(initial?.title ?? '');
  const [subtitle, setSubtitle] = useState(initial?.subtitle ?? '');
  const [imageUrl, setImageUrl] = useState(initial?.imageUrl ?? '');
  const [mobileImageUrl, setMobileImageUrl] = useState(initial?.mobileImageUrl ?? '');
  const [btnText, setBtnText] = useState(initial?.btnText ?? 'Ver Camisas');
  const [btnLink, setBtnLink] = useState(initial?.btnLink ?? '#catalogo-completo');
  const [active, setActive] = useState(initial?.active ?? true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await onSave(
        { badge, title, subtitle, imageUrl, mobileImageUrl, btnText, btnLink, active },
        initial?.id
      );
    } catch (err) {
      setError((err as Error).message);
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4 text-[#0A0A0A]">
      <div>
        <label className={labelClass}>Etiqueta Superior (Badge)</label>
        <input
          value={badge}
          onChange={(e) => setBadge(e.target.value)}
          className={inputClass}
          placeholder="Ej: NUEVA COLECCIÓN 2026"
        />
      </div>

      <div>
        <label className={labelClass}>Título del Slide</label>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          className={inputClass}
          placeholder="Ej: KONG STTYLES • CAMISAS DE OTRO NIVEL"
        />
      </div>

      <div>
        <label className={labelClass}>Subtítulo / Descripción</label>
        <textarea
          value={subtitle}
          onChange={(e) => setSubtitle(e.target.value)}
          rows={2}
          className={inputClass}
          placeholder="Texto comercial que invita a comprar"
        />
      </div>

      <ImageField
        value={imageUrl}
        onChange={setImageUrl}
        label="Imagen Principal del Slider (Computador)"
        hint="Recomendado: foto horizontal ancha (ej. 1600x800)."
      />

      <ImageField
        value={mobileImageUrl}
        onChange={setMobileImageUrl}
        label="Imagen para Celular (Opcional)"
        hint="Si la dejas vacía, se usará la misma imagen principal."
      />

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={labelClass}>Texto del Botón</label>
          <input
            value={btnText}
            onChange={(e) => setBtnText(e.target.value)}
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>Enlace del Botón</label>
          <input
            value={btnLink}
            onChange={(e) => setBtnLink(e.target.value)}
            className={inputClass}
          />
        </div>
      </div>

      <label className="flex items-center gap-2 text-xs font-black text-[#0A0A0A] cursor-pointer pt-2">
        <input
          type="checkbox"
          checked={active}
          onChange={(e) => setActive(e.target.checked)}
          className="accent-[#262626] w-4 h-4 rounded"
        />
        <span>Slide activo (visible en el carrusel de inicio)</span>
      </label>

      {error && <p className="text-xs font-bold text-[#E11D48]">{error}</p>}

      <div className="flex justify-end gap-2 pt-4 border-t border-[#E5E5E5]">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 text-xs sm:text-sm font-bold text-[#404040] hover:text-[#0A0A0A] rounded-xl cursor-pointer"
        >
          Cancelar
        </button>
        <button
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-black bg-[#262626] text-[#FFFFFF] hover:bg-[#000000] rounded-xl shadow-sm cursor-pointer"
        >
          {saving && <Loader2 className="w-4 h-4 animate-spin" />}
          <span>Guardar Slide</span>
        </button>
      </div>
    </form>
  );
}

/* ---------- Dashboard General (6 Módulos Limpios e Intuitivos) ---------- */
export function AdminDashboard({ initial }: { initial: StoreData }) {
  const [store, setStore] = useState<StoreData>(initial);
  const [activeModule, setActiveModule] = useState<AdminModule>('inicio');

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCatFilter, setSelectedCatFilter] = useState('all');

  const [editingProduct, setEditingProduct] = useState<StoreProduct | 'new' | null>(null);
  const [editingCategory, setEditingCategory] = useState<ProductCategory | 'new' | null>(null);
  const [editingBanner, setEditingBanner] = useState<StoreBanner | 'new' | null>(null);
  const [editingSection, setEditingSection] = useState<StoreSection | null>(null);
  const [addingSection, setAddingSection] = useState(false);

  const [settingsForm, setSettingsForm] = useState<StoreSettings>(initial.settings);
  const [savingSettings, setSavingSettings] = useState(false);

  const [toast, setToast] = useState<Toast>(null);

  const notify = (type: 'ok' | 'err', msg: string) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 3200);
  };

  /* ----- Secciones ----- */
  const moveSection = async (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= store.sections.length) return;

    const copy = [...store.sections];
    const temp = copy[index];
    copy[index] = copy[targetIndex];
    copy[targetIndex] = temp;

    const reordered = copy.map((sec, i) => ({ ...sec, order: i + 1 }));
    setStore((s) => ({ ...s, sections: reordered }));

    try {
      await api('/api/admin/sections', 'PUT', reordered);
      notify('ok', 'Orden de secciones actualizado');
    } catch (e) {
      notify('err', (e as Error).message);
    }
  };

  const toggleSectionActive = async (sec: StoreSection) => {
    const updated = { ...sec, active: !sec.active };
    setStore((s) => ({
      ...s,
      sections: s.sections.map((x) => (x.id === sec.id ? updated : x)),
    }));
    try {
      await api(`/api/admin/sections/${sec.id}`, 'PUT', updated);
      notify('ok', sec.active ? 'Sección ocultada' : 'Sección activada');
    } catch (e) {
      notify('err', (e as Error).message);
    }
  };

  const saveSection = async (sec: StoreSection) => {
    const saved = await api<StoreSection>(`/api/admin/sections/${sec.id}`, 'PUT', sec);
    setStore((s) => ({
      ...s,
      sections: s.sections.map((x) => (x.id === sec.id ? saved : x)),
    }));
    notify('ok', 'Sección guardada');
  };

  const addSection = async (type: SectionType) => {
    const tpl = SECTION_TEMPLATES[type];
    try {
      const created = await api<StoreSection>('/api/admin/sections', 'POST', {
        type,
        name: tpl.name,
        title: tpl.title,
        subtitle: '',
        active: true,
        content: tpl.content,
      });
      setStore((s) => ({ ...s, sections: [...s.sections, created] }));
      setAddingSection(false);
      setEditingSection(created);
      notify('ok', 'Sección agregada al final de la tienda. Edítala y muévela donde quieras.');
    } catch (e) {
      notify('err', (e as Error).message);
    }
  };

  const deleteSection = async (sec: StoreSection) => {
    if (!confirm(`¿Eliminar la sección "${sec.name}"?`)) return;
    try {
      await api(`/api/admin/sections/${sec.id}`, 'DELETE');
      const remaining = store.sections
        .filter((x) => x.id !== sec.id)
        .map((x, i) => ({ ...x, order: i + 1 }));
      setStore((s) => ({ ...s, sections: remaining }));
      await api('/api/admin/sections', 'PUT', remaining);
      notify('ok', 'Sección eliminada');
    } catch (e) {
      notify('err', (e as Error).message);
    }
  };

  /* ----- Productos ----- */
  const saveProduct = async (data: Omit<StoreProduct, 'id'>, id?: string) => {
    const saved = id
      ? await api<StoreProduct>(`/api/admin/products/${id}`, 'PUT', data)
      : await api<StoreProduct>('/api/admin/products', 'POST', data);

    setStore((s) => ({
      ...s,
      products: id ? s.products.map((p) => (p.id === id ? saved : p)) : [saved, ...s.products],
    }));
    setEditingProduct(null);
    notify('ok', id ? 'Producto actualizado' : 'Producto publicado');
  };

  const duplicateProduct = async (p: StoreProduct) => {
    try {
      const duplicated = await api<StoreProduct>(`/api/admin/products/${p.id}/duplicate`, 'POST');
      setStore((s) => ({ ...s, products: [duplicated, ...s.products] }));
      notify('ok', `Duplicado como "${duplicated.name}"`);
    } catch (e) {
      notify('err', (e as Error).message);
    }
  };

  const toggleProductActive = async (p: StoreProduct) => {
    const updated = await api<StoreProduct>(`/api/admin/products/${p.id}`, 'PUT', {
      ...p,
      active: !p.active,
    });
    setStore((s) => ({
      ...s,
      products: s.products.map((x) => (x.id === p.id ? updated : x)),
    }));
    notify('ok', p.active ? 'Prenda ocultada' : 'Prenda visible');
  };

  const toggleProductFeatured = async (p: StoreProduct) => {
    const updated = await api<StoreProduct>(`/api/admin/products/${p.id}`, 'PUT', {
      ...p,
      featured: !p.featured,
    });
    setStore((s) => ({
      ...s,
      products: s.products.map((x) => (x.id === p.id ? updated : x)),
    }));
    notify('ok', p.featured ? 'Quitado de destacados' : 'Marcado como destacado');
  };

  const deleteProduct = async (p: StoreProduct) => {
    if (!confirm(`¿Eliminar definitivamente "${p.name}"?`)) return;
    await api(`/api/admin/products/${p.id}`, 'DELETE');
    setStore((s) => ({ ...s, products: s.products.filter((x) => x.id !== p.id) }));
    notify('ok', 'Producto eliminado');
  };

  /* ----- Categorías ----- */
  const saveCategory = async (data: Omit<ProductCategory, 'id'>, id?: string) => {
    const saved = id
      ? await api<ProductCategory>(`/api/admin/categories/${id}`, 'PUT', data)
      : await api<ProductCategory>('/api/admin/categories', 'POST', data);

    setStore((s) => ({
      ...s,
      categories: id
        ? s.categories.map((c) => (c.id === id ? saved : c))
        : [...s.categories, saved],
    }));
    setEditingCategory(null);
    notify('ok', id ? 'Categoría actualizada' : 'Categoría agregada a la tienda');
  };

  const toggleCategoryActive = async (c: ProductCategory) => {
    try {
      const saved = await api<ProductCategory>(`/api/admin/categories/${c.id}`, 'PUT', {
        ...c,
        active: !c.active,
      });
      setStore((s) => ({
        ...s,
        categories: s.categories.map((x) => (x.id === c.id ? saved : x)),
      }));
      notify('ok', c.active ? 'Categoría ocultada' : 'Categoría activada');
    } catch (e) {
      notify('err', (e as Error).message);
    }
  };

  const moveCategory = async (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= store.categories.length) return;
    const copy = [...store.categories];
    const tmp = copy[index];
    copy[index] = copy[targetIndex];
    copy[targetIndex] = tmp;
    const reordered = copy.map((c, i) => ({ ...c, order: i + 1 }));
    setStore((s) => ({ ...s, categories: reordered }));
    try {
      await api('/api/admin/categories', 'PUT', reordered);
      notify('ok', 'Orden de categorías actualizado');
    } catch (e) {
      notify('err', (e as Error).message);
    }
  };

  const deleteCategory = async (c: ProductCategory) => {
    if (!confirm(`¿Eliminar la categoría "${c.name}"?`)) return;
    try {
      await api(`/api/admin/categories/${c.id}`, 'DELETE');
      setStore((s) => ({ ...s, categories: s.categories.filter((x) => x.id !== c.id) }));
      notify('ok', 'Categoría eliminada');
    } catch (e) {
      notify('err', (e as Error).message);
    }
  };

  /* ----- Sliders / Banners ----- */
  const saveBanner = async (data: Omit<StoreBanner, 'id'>, id?: string) => {
    const saved = id
      ? await api<StoreBanner>(`/api/admin/banners/${id}`, 'PUT', data)
      : await api<StoreBanner>('/api/admin/banners', 'POST', data);

    setStore((s) => ({
      ...s,
      banners: id ? s.banners.map((b) => (b.id === id ? saved : b)) : [...s.banners, saved],
    }));
    setEditingBanner(null);
    notify('ok', id ? 'Slide actualizado' : 'Nuevo slide agregado al carrusel');
  };

  const toggleBannerActive = async (b: StoreBanner) => {
    const saved = await api<StoreBanner>(`/api/admin/banners/${b.id}`, 'PUT', {
      ...b,
      active: !b.active,
    });
    setStore((s) => ({
      ...s,
      banners: s.banners.map((x) => (x.id === b.id ? saved : x)),
    }));
    notify('ok', b.active ? 'Slide ocultado' : 'Slide visible en el carrusel');
  };

  const moveBanner = async (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= store.banners.length) return;
    const copy = [...store.banners];
    const tmp = copy[index];
    copy[index] = copy[targetIndex];
    copy[targetIndex] = tmp;
    const reordered = copy.map((b, i) => ({ ...b, order: i + 1 }));
    setStore((s) => ({ ...s, banners: reordered }));
    try {
      await api('/api/admin/banners', 'PUT', reordered);
      notify('ok', 'Orden de sliders actualizado');
    } catch (e) {
      notify('err', (e as Error).message);
    }
  };

  const deleteBanner = async (b: StoreBanner) => {
    if (!confirm(`¿Eliminar el slide "${b.title}"?`)) return;
    await api(`/api/admin/banners/${b.id}`, 'DELETE');
    setStore((s) => ({ ...s, banners: s.banners.filter((x) => x.id !== b.id) }));
    notify('ok', 'Slide eliminado');
  };

  /* ----- Guardar Configuración & WhatsApp ----- */
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const updated = await api<StoreSettings>('/api/admin/settings', 'PUT', settingsForm);
      setStore((s) => ({ ...s, settings: updated }));
      setSettingsForm(updated);
      notify('ok', 'Cambios guardados y aplicados en la tienda');
    } catch (err) {
      notify('err', (err as Error).message);
    } finally {
      setSavingSettings(false);
    }
  };

  /* ----- Cambiar Clave y Usuario de Administrador ----- */
  const [newAdminUser, setNewAdminUser] = useState('');
  const [currentPass, setCurrentPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [savingPass, setSavingPass] = useState(false);

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPass.length < 8) {
      notify('err', 'La nueva contraseña debe tener mínimo 8 caracteres');
      return;
    }
    if (newPass !== confirmPass) {
      notify('err', 'Las contraseñas nuevas no coinciden');
      return;
    }
    setSavingPass(true);
    try {
      const res = await api<{ ok: boolean; username: string; persistedIn: 'supabase' | 'local' }>(
        '/api/admin/change-password',
        'POST',
        { currentPassword: currentPass, newPassword: newPass, newUsername: newAdminUser }
      );
      setCurrentPass('');
      setNewPass('');
      setConfirmPass('');
      setNewAdminUser('');
      notify(
        'ok',
        res.persistedIn === 'supabase'
          ? `Credenciales actualizadas en Supabase (${res.username})`
          : `Credenciales actualizadas (${res.username})`
      );
    } catch (err) {
      notify('err', (err as Error).message);
    } finally {
      setSavingPass(false);
    }
  };

  const filteredProducts = store.products.filter((p) => {
    const matchSearch =
      !searchTerm ||
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchCat = selectedCatFilter === 'all' || p.categoryId === selectedCatFilter;
    return matchSearch && matchCat;
  });

  const cleanWaPreview = settingsForm.whatsappPhone.replace(/[^0-9]/g, '');

  return (
    <div className="space-y-8 text-[#0A0A0A]">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-[#D4D4D4] pb-6">
        <div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-[#262626] text-[#FFFFFF] text-[10px] font-black uppercase tracking-wider mb-2">
            ADMINISTRADOR PRIVADO
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-[#0A0A0A] tracking-tight uppercase">
            {store.settings.storeName}
          </h1>
          <p className="text-xs sm:text-sm text-[#404040] mt-0.5 font-medium">
            Sube prendas con varias fotos, configura sliders, maneja categorías y cambia tu WhatsApp fácilmente.
          </p>
        </div>

        <a
          href="/"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#0A0A0A] hover:bg-[#262626] text-[#FFFFFF] text-xs font-black rounded-xl shadow-sm transition-colors cursor-pointer"
        >
          <span>Ver tienda en vivo</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-[#D4D4D4] no-scrollbar">
        {[
          { id: 'inicio', label: 'Inicio', icon: LayoutDashboard },
          { id: 'productos', label: `Prendas (${store.products.length})`, icon: Package },
          { id: 'sliders', label: `Sliders (${store.banners.length})`, icon: ImageIcon },
          { id: 'categorias', label: `Categorías (${store.categories.length})`, icon: Layers },
          { id: 'personalizar', label: 'Secciones', icon: SlidersHorizontal },
          { id: 'textos', label: 'Todos los Textos', icon: Type },
          { id: 'configuracion', label: 'WhatsApp & Tienda', icon: SettingsIcon },
        ].map((tab) => {
          const Icon = tab.icon;
          const isCurrent = activeModule === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveModule(tab.id as AdminModule)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-black whitespace-nowrap transition-all cursor-pointer ${
                isCurrent
                  ? 'bg-[#262626] text-[#FFFFFF] shadow-md shadow-[#262626]/25'
                  : 'bg-[#FFFFFF] text-[#0A0A0A] hover:bg-[#E5E5E5] border border-[#D4D4D4]'
              }`}
            >
              <Icon className={`w-4 h-4 ${isCurrent ? 'text-[#FFFFFF]' : 'text-[#262626]'}`} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Advertencia si WhatsApp no está configurado correctamente */}
      {!isValidWhatsAppPhone(store.settings.whatsappPhone) && (
        <div className="p-4 rounded-2xl bg-[#FFF1F2] border-2 border-[#E11D48] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-xs sm:text-sm font-bold text-[#9F1239]">
            ⚠ Atención: El número de WhatsApp global está incompleto o inválido ({store.settings.whatsappPhone || 'vacío'}). Los botones de pedido no funcionarán bien hasta que lo configures.
          </p>
          <button
            type="button"
            onClick={() => setActiveModule('configuracion')}
            className="px-4 py-2 bg-[#E11D48] text-[#FFFFFF] text-xs font-black rounded-xl shrink-0 cursor-pointer"
          >
            Configurar WhatsApp
          </button>
        </div>
      )}

      {/* MODULE 1: INICIO */}
      {activeModule === 'inicio' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 rounded-3xl bg-[#FFFFFF] border border-[#D4D4D4] shadow-xs">
              <span className="text-[10px] font-black text-[#262626] uppercase tracking-wider">
                PRENDAS EN CATÁLOGO
              </span>
              <p className="text-3xl font-black text-[#0A0A0A] mt-1">{store.products.length}</p>
            </div>
            <div className="p-5 rounded-3xl bg-[#FFFFFF] border border-[#D4D4D4] shadow-xs">
              <span className="text-[10px] font-black text-[#262626] uppercase tracking-wider">
                SLIDERS ACTIVOS
              </span>
              <p className="text-3xl font-black text-[#0A0A0A] mt-1">
                {store.banners.filter((b) => b.active).length}
              </p>
            </div>
            <div className="p-5 rounded-3xl bg-[#FFFFFF] border border-[#D4D4D4] shadow-xs">
              <span className="text-[10px] font-black text-[#262626] uppercase tracking-wider">
                CATEGORÍAS ACTIVAS
              </span>
              <p className="text-3xl font-black text-[#0A0A0A] mt-1">
                {store.categories.filter((c) => c.active).length}
              </p>
            </div>
            <div className="p-5 rounded-3xl bg-[#FFFFFF] border border-[#D4D4D4] shadow-xs">
              <span className="text-[10px] font-black text-[#059669] uppercase tracking-wider">
                WHATSAPP CONFIGURADO
              </span>
              <p className="text-sm font-black text-[#0A0A0A] mt-2 truncate">
                +{store.settings.whatsappPhone}
              </p>
            </div>
          </div>

          <div className="p-6 rounded-3xl bg-[#FFFFFF] border border-[#D4D4D4] space-y-4">
            <h3 className="font-black uppercase tracking-tight text-base text-[#0A0A0A]">
              Acciones Rápidas
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              <button
                type="button"
                onClick={() => {
                  setActiveModule('productos');
                  setEditingProduct('new');
                }}
                className="p-4 rounded-2xl bg-[#F4F4F4] hover:bg-[#E5E5E5] border border-[#D4D4D4] text-left transition-colors cursor-pointer"
              >
                <Plus className="w-5 h-5 text-[#262626] mb-2" />
                <h4 className="font-black text-xs uppercase text-[#0A0A0A]">Subir Nueva Prenda</h4>
                <p className="text-[11px] text-[#404040] mt-0.5">
                  Agrega camisas con varias fotos, tallas y zoom.
                </p>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveModule('sliders');
                  setEditingBanner('new');
                }}
                className="p-4 rounded-2xl bg-[#F4F4F4] hover:bg-[#E5E5E5] border border-[#D4D4D4] text-left transition-colors cursor-pointer"
              >
                <ImageIcon className="w-5 h-5 text-[#262626] mb-2" />
                <h4 className="font-black text-xs uppercase text-[#0A0A0A]">Agregar Slide Hero</h4>
                <p className="text-[11px] text-[#404040] mt-0.5">
                  Sube banners al carrusel principal de inicio.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setActiveModule('categorias')}
                className="p-4 rounded-2xl bg-[#F4F4F4] hover:bg-[#E5E5E5] border border-[#D4D4D4] text-left transition-colors cursor-pointer"
              >
                <Layers className="w-5 h-5 text-[#262626] mb-2" />
                <h4 className="font-black text-xs uppercase text-[#0A0A0A]">Gestionar Categorías</h4>
                <p className="text-[11px] text-[#404040] mt-0.5">
                  Agrega gorras, buzos o lo que quieras vender después.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setActiveModule('configuracion')}
                className="p-4 rounded-2xl bg-[#ECFDF5] hover:bg-[#D1FAE5] border border-[#6EE7B7] text-left transition-colors cursor-pointer"
              >
                <MessageCircle className="w-5 h-5 text-[#059669] mb-2" />
                <h4 className="font-black text-xs uppercase text-[#0A0A0A]">Cambiar WhatsApp</h4>
                <p className="text-[11px] text-[#404040] mt-0.5">
                  Define el número donde recibirás los pedidos.
                </p>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODULE 2: PRODUCTOS */}
      {activeModule === 'productos' && (
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 flex-1 max-w-lg">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-2.5 w-4 h-4 text-[#262626]" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Buscar camisa o producto..."
                  className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm bg-[#FFFFFF] border border-[#D4D4D4] rounded-xl text-[#0A0A0A]"
                />
              </div>

              <select
                value={selectedCatFilter}
                onChange={(e) => setSelectedCatFilter(e.target.value)}
                className="px-3 py-2 text-xs sm:text-sm font-bold bg-[#FFFFFF] border border-[#D4D4D4] rounded-xl text-[#0A0A0A]"
              >
                <option value="all">Todas las categorías</option>
                {store.categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() => setEditingProduct('new')}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#262626] hover:bg-[#000000] text-[#FFFFFF] text-xs sm:text-sm font-black rounded-xl cursor-pointer shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>Nueva Prenda / Producto</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredProducts.map((p) => {
              const cat = store.categories.find((c) => c.id === p.categoryId);
              const photoCount = Array.from(
                new Set([p.thumbnail, ...(p.images || [])].filter(Boolean))
              ).length;
              return (
                <div
                  key={p.id}
                  className={`p-4 rounded-3xl bg-[#FFFFFF] border border-[#D4D4D4] flex gap-4 items-start shadow-xs transition-opacity ${
                    p.active ? '' : 'opacity-55'
                  }`}
                >
                  <div className="w-24 h-24 rounded-2xl bg-[#F4F4F4] border border-[#E5E5E5] shrink-0 flex items-center justify-center overflow-hidden relative">
                    {p.thumbnail ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={p.thumbnail} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <Package className="w-7 h-7 text-[#262626]" />
                    )}
                    {photoCount > 1 && (
                      <span className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded-md bg-[#0A0A0A]/80 text-[#FFFFFF] text-[9px] font-black">
                        {photoCount} fotos
                      </span>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <span className="text-[10px] font-black text-[#262626] uppercase block truncate">
                          {cat?.name || 'General'}
                        </span>
                        <h4 className="text-sm font-black text-[#0A0A0A] truncate leading-tight">
                          {p.name}
                        </h4>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="text-sm font-black text-[#0A0A0A]">
                          {formatCurrency(p.price, store.settings.currencySymbol)}
                        </span>
                        {p.comparePrice && (
                          <span className="text-[10px] text-[#E11D48] line-through block font-bold">
                            {formatCurrency(p.comparePrice, store.settings.currencySymbol)}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 mt-2 text-[11px]">
                      <span className="px-2 py-0.5 rounded-md bg-[#F4F4F4] text-[#0A0A0A] font-bold border border-[#E5E5E5]">
                        Stock: {p.stock}
                      </span>
                      {p.featured && (
                        <span className="px-2 py-0.5 rounded-md bg-[#262626] text-[#FFFFFF] font-bold">
                          Destacado
                        </span>
                      )}
                      {p.isNew && (
                        <span className="px-2 py-0.5 rounded-md bg-[#0A0A0A] text-[#FFFFFF] font-bold">
                          Nuevo
                        </span>
                      )}
                      {!p.active && (
                        <span className="px-2 py-0.5 rounded-md bg-[#FFF1F2] text-[#E11D48] font-bold">
                          Oculto
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-end gap-1.5 mt-3 pt-3 border-t border-[#E5E5E5]">
                      <button
                        type="button"
                        onClick={() => toggleProductFeatured(p)}
                        className={`p-2 rounded-lg border cursor-pointer ${
                          p.featured
                            ? 'bg-[#262626] text-[#FFFFFF] border-[#262626]'
                            : 'bg-[#F4F4F4] text-[#0A0A0A] border-[#E5E5E5]'
                        }`}
                        title="Destacar"
                      >
                        <Star className={`w-3.5 h-3.5 ${p.featured ? 'fill-[#FFFFFF]' : ''}`} />
                      </button>

                      <button
                        type="button"
                        onClick={() => toggleProductActive(p)}
                        className="p-2 bg-[#F4F4F4] hover:bg-[#E5E5E5] text-[#0A0A0A] rounded-lg border border-[#E5E5E5] cursor-pointer"
                        title={p.active ? 'Ocultar' : 'Mostrar'}
                      >
                        {p.active ? (
                          <Eye className="w-3.5 h-3.5 text-[#059669]" />
                        ) : (
                          <EyeOff className="w-3.5 h-3.5 text-[#E11D48]" />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => duplicateProduct(p)}
                        className="p-2 bg-[#F4F4F4] hover:bg-[#E5E5E5] text-[#0A0A0A] rounded-lg border border-[#E5E5E5] cursor-pointer"
                        title="Duplicar"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => setEditingProduct(p)}
                        className="p-2 bg-[#0A0A0A] hover:bg-[#262626] text-[#FFFFFF] rounded-lg cursor-pointer"
                        title="Editar"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => deleteProduct(p)}
                        className="p-2 bg-[#FFF1F2] hover:bg-[#FFE4E6] text-[#E11D48] rounded-lg cursor-pointer"
                        title="Eliminar"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* MODULE 3: SLIDERS DE IMÁGENES (HERO CAROUSEL) */}
      {activeModule === 'sliders' && (
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-black uppercase tracking-tight text-base text-[#0A0A0A]">
                Sliders de Imágenes de la Portada ({store.banners.length})
              </h3>
              <p className="text-xs text-[#404040]">
                Cada slide activo aparece automáticamente en el carrusel principal de Kong sttyles con flechas y cambio automático.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setEditingBanner('new')}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#262626] hover:bg-[#000000] text-[#FFFFFF] text-xs sm:text-sm font-black rounded-xl cursor-pointer shadow-sm shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Nuevo Slide</span>
            </button>
          </div>

          <div className="space-y-3">
            {store.banners.map((b, index) => (
              <div
                key={b.id}
                className={`p-4 rounded-3xl bg-[#FFFFFF] border border-[#D4D4D4] flex flex-col sm:flex-row items-start sm:items-center gap-4 shadow-xs ${
                  b.active ? '' : 'opacity-60'
                }`}
              >
                {/* Preview thumbnail */}
                <div className="w-full sm:w-44 h-28 rounded-2xl overflow-hidden bg-[#0A0A0A] border border-[#E5E5E5] shrink-0 flex items-center justify-center relative">
                  {b.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={b.imageUrl} alt={b.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="text-center p-3">
                      <ImageIcon className="w-6 h-6 text-[#FFFFFF] mx-auto mb-1" />
                      <span className="text-[10px] font-bold text-[#E5E5E5] uppercase">
                        Sin foto (fondo azul/negro)
                      </span>
                    </div>
                  )}
                  <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-[#262626] text-[#FFFFFF] text-[10px] font-black">
                    Slide #{index + 1}
                  </span>
                </div>

                {/* Slide Info */}
                <div className="flex-1 min-w-0 space-y-1">
                  {b.badge && (
                    <span className="inline-block text-[10px] font-black text-[#262626] bg-[#F4F4F4] px-2 py-0.5 rounded-md uppercase">
                      {b.badge}
                    </span>
                  )}
                  <h4 className="font-black text-base uppercase text-[#0A0A0A] leading-tight">
                    {b.title}
                  </h4>
                  {b.subtitle && (
                    <p className="text-xs text-[#404040] line-clamp-2">{b.subtitle}</p>
                  )}
                  <p className="text-[11px] font-bold text-[#262626]">
                    Botón: {b.btnText || 'Ver Catálogo'} → {b.btnLink || '#catalogo-completo'}
                  </p>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1.5 self-end sm:self-center">
                  <div className="flex items-center border border-[#D4D4D4] rounded-xl overflow-hidden bg-[#F4F4F4]">
                    <button
                      type="button"
                      disabled={index === 0}
                      onClick={() => moveBanner(index, 'up')}
                      className="p-2 hover:bg-[#FFFFFF] text-[#0A0A0A] disabled:opacity-30 cursor-pointer"
                      title="Mover antes"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={index === store.banners.length - 1}
                      onClick={() => moveBanner(index, 'down')}
                      className="p-2 hover:bg-[#FFFFFF] text-[#0A0A0A] disabled:opacity-30 cursor-pointer"
                      title="Mover después"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleBannerActive(b)}
                    className="p-2 bg-[#F4F4F4] hover:bg-[#E5E5E5] rounded-xl border border-[#D4D4D4] cursor-pointer"
                    title={b.active ? 'Ocultar slide' : 'Mostrar slide'}
                  >
                    {b.active ? (
                      <Eye className="w-4 h-4 text-[#059669]" />
                    ) : (
                      <EyeOff className="w-4 h-4 text-[#E11D48]" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setEditingBanner(b)}
                    className="p-2 bg-[#0A0A0A] hover:bg-[#262626] text-[#FFFFFF] rounded-xl cursor-pointer"
                    title="Editar slide"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => deleteBanner(b)}
                    className="p-2 bg-[#FFF1F2] hover:bg-[#FFE4E6] text-[#E11D48] rounded-xl cursor-pointer"
                    title="Eliminar slide"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODULE 4: CATEGORÍAS DINÁMICAS */}
      {activeModule === 'categorias' && (
        <div className="space-y-5">
          <div className="p-4 rounded-2xl bg-[#F4F4F4] border border-[#D4D4D4] text-xs sm:text-sm text-[#171717] font-medium">
            Por el momento tu tienda está lista para <strong className="font-black">Camisas</strong>. Cuando quieras vender Gorras, Buzos, Pantalones, Calzado o Accesorios, créalos aquí y la tienda los acomodará automáticamente en el menú, tarjetas y filtros.
          </div>

          <div className="flex justify-between items-center gap-3">
            <h3 className="font-black uppercase tracking-tight text-base text-[#0A0A0A]">
              Categorías de la Tienda ({store.categories.length})
            </h3>
            <button
              type="button"
              onClick={() => setEditingCategory('new')}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#262626] hover:bg-[#000000] text-[#FFFFFF] text-xs sm:text-sm font-black rounded-xl cursor-pointer shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>Nueva Categoría</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {store.categories.map((c, index) => {
              const count = store.products.filter((p) => p.categoryId === c.id).length;
              return (
                <div
                  key={c.id}
                  className={`p-5 rounded-3xl bg-[#FFFFFF] border border-[#D4D4D4] flex flex-col justify-between shadow-xs ${
                    c.active ? '' : 'opacity-60'
                  }`}
                >
                  <div className="space-y-3">
                    {c.imageUrl && (
                      <div className="h-28 w-full rounded-2xl overflow-hidden bg-[#F4F4F4]">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={c.imageUrl} alt={c.name} className="w-full h-full object-cover" />
                      </div>
                    )}
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="font-black text-[#0A0A0A] text-base uppercase">{c.name}</h4>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#F4F4F4] text-[#262626] text-[10px] font-black border border-[#D4D4D4]">
                        {count} {count === 1 ? 'prenda' : 'prendas'}
                      </span>
                    </div>
                    {c.description && (
                      <p className="text-xs text-[#404040] line-clamp-2">{c.description}</p>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-4 mt-4 border-t border-[#E5E5E5]">
                    <span className="text-[11px] font-black">
                      {c.active ? (
                        <span className="text-[#059669]">Activa</span>
                      ) : (
                        <span className="text-[#E11D48]">Oculta</span>
                      )}
                    </span>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={index === 0}
                        onClick={() => moveCategory(index, 'up')}
                        className="p-1.5 bg-[#F4F4F4] hover:bg-[#E5E5E5] text-[#0A0A0A] rounded-lg border border-[#D4D4D4] disabled:opacity-30 cursor-pointer"
                        title="Subir"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={index === store.categories.length - 1}
                        onClick={() => moveCategory(index, 'down')}
                        className="p-1.5 bg-[#F4F4F4] hover:bg-[#E5E5E5] text-[#0A0A0A] rounded-lg border border-[#D4D4D4] disabled:opacity-30 cursor-pointer"
                        title="Bajar"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleCategoryActive(c)}
                        className="p-1.5 bg-[#F4F4F4] hover:bg-[#E5E5E5] rounded-lg border border-[#D4D4D4] cursor-pointer"
                        title={c.active ? 'Ocultar' : 'Activar'}
                      >
                        {c.active ? (
                          <Eye className="w-3.5 h-3.5 text-[#059669]" />
                        ) : (
                          <EyeOff className="w-3.5 h-3.5 text-[#E11D48]" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingCategory(c)}
                        className="p-1.5 bg-[#0A0A0A] hover:bg-[#262626] text-[#FFFFFF] rounded-lg cursor-pointer"
                        title="Editar"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteCategory(c)}
                        className="p-1.5 bg-[#FFF1F2] hover:bg-[#FFE4E6] text-[#E11D48] rounded-lg cursor-pointer"
                        title="Eliminar"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* MODULE 5: PERSONALIZAR SECCIONES */}
      {activeModule === 'personalizar' && (
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-black uppercase tracking-tight text-base text-[#0A0A0A]">
                Orden y Contenido de Secciones
              </h3>
              <p className="text-xs text-[#404040]">
                Sube o baja secciones, ocúltalas con un clic, edítalas o agrega nuevas (sliders de imágenes, cintas, bloques…).
              </p>
            </div>
            <button
              type="button"
              onClick={() => setAddingSection(true)}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#0A0A0A] hover:bg-[#262626] text-[#FFFFFF] text-xs sm:text-sm font-black rounded-xl cursor-pointer shadow-sm shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Agregar sección</span>
            </button>
          </div>

          <div className="space-y-3">
            {store.sections.map((sec, index) => (
              <div
                key={sec.id}
                className={`p-4 sm:p-5 rounded-2xl bg-[#FFFFFF] border border-[#D4D4D4] flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs transition-opacity ${
                  sec.active ? '' : 'opacity-55'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="w-8 h-8 rounded-xl bg-[#F4F4F4] text-[#262626] text-xs font-black flex items-center justify-center border border-[#D4D4D4]">
                    {index + 1}
                  </span>
                  <div>
                    <h4 className="font-black text-sm uppercase text-[#0A0A0A]">{sec.name}</h4>
                    <p className="text-xs text-[#404040] mt-0.5 truncate max-w-md">
                      {sec.title}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-auto">
                  <div className="flex items-center border border-[#D4D4D4] rounded-xl overflow-hidden bg-[#F4F4F4]">
                    <button
                      type="button"
                      disabled={index === 0}
                      onClick={() => moveSection(index, 'up')}
                      className="p-2 hover:bg-[#FFFFFF] text-[#0A0A0A] disabled:opacity-30 cursor-pointer"
                      title="Subir sección"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={index === store.sections.length - 1}
                      onClick={() => moveSection(index, 'down')}
                      className="p-2 hover:bg-[#FFFFFF] text-[#0A0A0A] disabled:opacity-30 cursor-pointer"
                      title="Bajar sección"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleSectionActive(sec)}
                    className="p-2 bg-[#F4F4F4] hover:bg-[#E5E5E5] rounded-xl border border-[#D4D4D4] cursor-pointer"
                    title={sec.active ? 'Ocultar' : 'Mostrar'}
                  >
                    {sec.active ? (
                      <Eye className="w-4 h-4 text-[#059669]" />
                    ) : (
                      <EyeOff className="w-4 h-4 text-[#E11D48]" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setEditingSection(sec)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#0A0A0A] hover:bg-[#262626] text-[#FFFFFF] rounded-xl text-xs font-black cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>Editar</span>
                  </button>

                  {sec.type !== 'hero_banner' && sec.type !== 'all_products' && (
                    <button
                      type="button"
                      onClick={() => deleteSection(sec)}
                      className="p-2 bg-[#FFF1F2] hover:bg-[#FFE4E6] text-[#E11D48] rounded-xl cursor-pointer"
                      title="Eliminar sección"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODULE 6: WHATSAPP & CONFIGURACIÓN DE TIENDA */}
      {activeModule === 'configuracion' && (
        <>
        <form onSubmit={handleSaveSettings} className="max-w-3xl space-y-6">
          {/* Card destacada de WhatsApp */}
          <div className="bg-[#FFFFFF] rounded-3xl border-2 border-[#25D366] p-6 sm:p-7 shadow-sm space-y-4">
            <div className="flex items-start justify-between gap-3 flex-wrap">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-[#25D366] text-[#FFFFFF] flex items-center justify-center">
                  <MessageCircle className="w-6 h-6 fill-[#FFFFFF]" />
                </div>
                <div>
                  <h3 className="font-black uppercase tracking-tight text-base sm:text-lg text-[#0A0A0A]">
                    WhatsApp de Recepción de Pedidos
                  </h3>
                  <p className="text-xs text-[#404040]">
                    Todos los botones de compra y el carrito redirigirán automáticamente a este número.
                  </p>
                </div>
              </div>

              {cleanWaPreview && (
                <a
                  href={`https://wa.me/${cleanWaPreview}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#ECFDF5] hover:bg-[#D1FAE5] text-[#059669] text-xs font-black border border-[#6EE7B7]"
                >
                  <span>Probar enlace wa.me/{cleanWaPreview}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Número de WhatsApp (con código de país)</label>
                <input
                  value={settingsForm.whatsappPhone}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, whatsappPhone: e.target.value })
                  }
                  required
                  className={inputClass}
                  placeholder="Ej: 573001234567"
                />
                <p className="text-[11px] text-[#059669] font-bold mt-1">
                  Ejemplo Colombia: 57 + tu celular de 10 dígitos (sin espacios ni signo +).
                </p>
              </div>

              <div>
                <label className={labelClass}>Mensaje inicial de WhatsApp</label>
                <input
                  value={settingsForm.whatsappMessage || ''}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, whatsappMessage: e.target.value })
                  }
                  className={inputClass}
                  placeholder="Hola! Quiero hacer un pedido en Kong sttyles."
                />
              </div>
            </div>
          </div>

          {/* Card de Configuración Global de Precios Promocionales */}
          <div className="bg-[#FFFFFF] rounded-3xl border border-[#D4D4D4] p-6 sm:p-7 shadow-xs space-y-4">
            <div>
              <h3 className="font-black uppercase tracking-tight text-base text-[#0A0A0A]">
                Precios Promocionales Globales
              </h3>
              <p className="text-xs text-[#404040]">
                Define el incremento sugerido (ej. $30.000 a $40.000 COP) para calcular precios anteriores y el estilo discreto de la etiqueta en toda la tienda.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className={labelClass}>Incremento Sugerido (COP)</label>
                <input
                  type="number"
                  min={0}
                  step={1000}
                  value={settingsForm.promoDefaultIncrement ?? 35000}
                  onChange={(e) =>
                    setSettingsForm({
                      ...settingsForm,
                      promoDefaultIncrement: Math.max(0, Number(e.target.value) || 0),
                    })
                  }
                  className={inputClass}
                  placeholder="35000"
                />
                <div className="flex items-center gap-1.5 mt-2">
                  {[30000, 35000, 40000].map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() =>
                        setSettingsForm({ ...settingsForm, promoDefaultIncrement: val })
                      }
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-black border cursor-pointer ${
                        (settingsForm.promoDefaultIncrement ?? 35000) === val
                          ? 'bg-[#0A0A0A] text-[#FFFFFF] border-[#0A0A0A]'
                          : 'bg-[#F4F4F4] text-[#0A0A0A] border-[#D4D4D4]'
                      }`}
                    >
                      +{formatCurrency(val, settingsForm.currencySymbol)}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className={labelClass}>Estilo de Etiqueta</label>
                <select
                  value={settingsForm.promoBadgeStyle || 'percent'}
                  onChange={(e) =>
                    setSettingsForm({
                      ...settingsForm,
                      promoBadgeStyle: e.target.value === 'offer' ? 'offer' : 'percent',
                    })
                  }
                  className={inputClass}
                >
                  <option value="percent">Porcentaje discreto (ej: -29%)</option>
                  <option value="offer">Texto fijo (ej: OFERTA)</option>
                </select>
              </div>

              <div>
                <label className={labelClass}>Texto Etiqueta Oferta</label>
                <input
                  value={settingsForm.promoBadgeLabel || ''}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, promoBadgeLabel: e.target.value })
                  }
                  className={inputClass}
                  placeholder="OFERTA"
                />
              </div>
            </div>
          </div>

          {/* Card de Identidad de Tienda */}
          <div className="bg-[#FFFFFF] rounded-3xl border border-[#D4D4D4] p-6 sm:p-7 shadow-xs space-y-4">
            <h3 className="font-black uppercase tracking-tight text-base text-[#0A0A0A]">
              Identidad, Barra Superior y Moneda
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className={labelClass}>Nombre de la Tienda</label>
                <input
                  value={settingsForm.storeName}
                  onChange={(e) => setSettingsForm({ ...settingsForm, storeName: e.target.value })}
                  required
                  className={inputClass}
                  placeholder="Kong sttyles"
                />
              </div>

              <div>
                <label className={labelClass}>Símbolo de Moneda</label>
                <input
                  value={settingsForm.currencySymbol}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, currencySymbol: e.target.value })
                  }
                  required
                  className={inputClass}
                  placeholder="$"
                />
              </div>

              <div>
                <label className={labelClass}>Código de Moneda (Barra superior)</label>
                <input
                  value={settingsForm.currencyLabel || ''}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, currencyLabel: e.target.value })
                  }
                  className={inputClass}
                  placeholder="COP"
                />
              </div>
            </div>

            <div>
              <label className={labelClass}>Slogan / Descripción Corta</label>
              <input
                value={settingsForm.tagline}
                onChange={(e) => setSettingsForm({ ...settingsForm, tagline: e.target.value })}
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Barra Superior de Anuncio (separa mensajes con |)</label>
              <input
                value={settingsForm.announcement}
                onChange={(e) => setSettingsForm({ ...settingsForm, announcement: e.target.value })}
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>País / Ubicación (Barra superior y portada)</label>
              <input
                value={settingsForm.location || ''}
                onChange={(e) => setSettingsForm({ ...settingsForm, location: e.target.value })}
                className={inputClass}
                placeholder="COLOMBIA"
              />
            </div>

            <ImageField
              value={settingsForm.logoUrl || ''}
              onChange={(url) => setSettingsForm({ ...settingsForm, logoUrl: url })}
              label="Logo de la Tienda (Opcional)"
              hint="Si lo dejas vacío se muestra el monograma K de Kong sttyles."
            />

            <div className="pt-4 border-t border-[#E5E5E5] flex justify-end">
              <button
                disabled={savingSettings}
                className="inline-flex items-center gap-2 px-7 py-3 bg-[#262626] hover:bg-[#000000] text-[#FFFFFF] text-xs sm:text-sm font-black rounded-xl cursor-pointer transition-all shadow-md"
              >
                {savingSettings ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Check className="w-4 h-4" />
                )}
                <span>Guardar Configuración</span>
              </button>
            </div>
          </div>
        </form>

          {/* Card de Seguridad y Cambio de Clave (Supabase) */}
          <form
            onSubmit={handleChangePassword}
            className="max-w-3xl mt-6 bg-[#FFFFFF] rounded-3xl border border-[#D4D4D4] p-6 sm:p-7 shadow-xs space-y-4"
          >
            <div>
              <h3 className="font-black uppercase tracking-tight text-base text-[#0A0A0A]">
                Seguridad del Administrador (Cambio de Clave)
              </h3>
              <p className="text-xs text-[#404040]">
                La contraseña se cifra con PBKDF2-SHA256 (120.000 iteraciones + salt aleatorio) y se guarda en Supabase (<code className="font-bold">admin_credentials</code>) o archivo protegido local.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Nuevo Usuario (Opcional)</label>
                <input
                  type="text"
                  minLength={3}
                  value={newAdminUser}
                  onChange={(e) => setNewAdminUser(e.target.value)}
                  className={inputClass}
                  placeholder="Dejar vacío para mantener el actual"
                />
              </div>
              <div>
                <label className={labelClass}>Contraseña Actual</label>
                <input
                  type="password"
                  required
                  value={currentPass}
                  onChange={(e) => setCurrentPass(e.target.value)}
                  className={inputClass}
                  placeholder="••••••••"
                />
              </div>
              <div>
                <label className={labelClass}>Nueva Contraseña (mín. 8)</label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={newPass}
                  onChange={(e) => setNewPass(e.target.value)}
                  className={inputClass}
                  placeholder="••••••••"
                />
              </div>
              <div>
                <label className={labelClass}>Confirmar Nueva Clave</label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={confirmPass}
                  onChange={(e) => setConfirmPass(e.target.value)}
                  className={inputClass}
                  placeholder="••••••••"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-[#E5E5E5] flex justify-end">
              <button
                type="submit"
                disabled={savingPass}
                className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#0A0A0A] hover:bg-[#262626] text-[#FFFFFF] text-xs font-black rounded-xl cursor-pointer transition-all"
              >
                {savingPass ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Check className="w-4 h-4" />
                )}
                <span>Actualizar Contraseña</span>
              </button>
            </div>
          </form>
        </>
      )}

      {/* MODULE 7: TODOS LOS TEXTOS DE LA PÁGINA */}
      {activeModule === 'textos' && (
        <form onSubmit={handleSaveSettings} className="max-w-4xl space-y-6">
          {/* Barra superior fija con botón Guardar visible siempre */}
          <div className="sticky top-2 z-20 p-3.5 sm:px-5 rounded-2xl bg-[#0A0A0A] text-[#FFFFFF] shadow-lg flex items-center justify-between gap-3">
            <p className="text-xs sm:text-sm font-bold">
              Edita cualquier texto y presiona <span className="text-[#25D366] font-black">Guardar</span> para aplicarlo en vivo.
            </p>
            <button
              type="submit"
              disabled={savingSettings}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#25D366] hover:bg-[#1FB955] text-[#FFFFFF] text-xs font-black rounded-xl cursor-pointer transition-all shrink-0 shadow-md"
            >
              {savingSettings ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Check className="w-4 h-4" />
              )}
              <span>Guardar Cambios</span>
            </button>
          </div>

          {/* Card 0: Marca, Logo y Marca de Agua */}
          <div className="bg-[#FFFFFF] rounded-3xl border border-[#D4D4D4] p-6 sm:p-7 shadow-xs space-y-4">
            <div className="flex items-start justify-between gap-3 flex-wrap">
              <div>
                <h3 className="font-black uppercase tracking-tight text-base text-[#0A0A0A]">
                  0. Marca, Logo y Marca de Agua
                </h3>
                <p className="text-xs text-[#404040]">
                  Cambia el nombre de tu marca, el logo o el texto gigante de fondo en la portada sin perder el diseño.
                </p>
              </div>
              <button
                type="submit"
                disabled={savingSettings}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0A0A0A] hover:bg-[#262626] text-[#FFFFFF] text-xs font-black rounded-xl cursor-pointer shrink-0"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Guardar</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Nombre de la Marca / Tienda</label>
                <input
                  value={settingsForm.storeName}
                  onChange={(e) => setSettingsForm({ ...settingsForm, storeName: e.target.value })}
                  required
                  className={inputClass}
                  placeholder="Kong sttyles"
                />
              </div>
              <div>
                <label className={labelClass}>Marca de Agua Gigante en Portada (Opcional)</label>
                <input
                  value={settingsForm.watermarkText || ''}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, watermarkText: e.target.value })
                  }
                  className={inputClass}
                  placeholder={settingsForm.storeName || 'KONG STTYLES'}
                />
              </div>
            </div>

            <div>
              <label className={labelClass}>Slogan / Descripción SEO</label>
              <input
                value={settingsForm.tagline}
                onChange={(e) => setSettingsForm({ ...settingsForm, tagline: e.target.value })}
                className={inputClass}
              />
            </div>

            <ImageField
              value={settingsForm.logoUrl || ''}
              onChange={(url) => setSettingsForm({ ...settingsForm, logoUrl: url })}
              label="Logo de la Marca (Opcional)"
              hint="Si lo dejas vacío se muestra el monograma inicial de tu marca."
            />
          </div>

          {/* Card 1: Textos de TODAS las Secciones (Portada, Cintas, Lookbook, Beneficios, Catálogo, etc.) */}
          <div className="bg-[#FFFFFF] rounded-3xl border border-[#D4D4D4] p-6 sm:p-7 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="font-black uppercase tracking-tight text-base text-[#0A0A0A]">
                  1. Textos e Imágenes de Cada Sección ({store.sections.length})
                </h3>
                <p className="text-xs text-[#404040]">
                  Haz clic en <strong className="font-black">Editar</strong> en cualquier sección para cambiar sus títulos, subtítulos, frases, botones e imágenes.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveModule('sliders')}
                className="px-3.5 py-2 bg-[#F4F4F4] hover:bg-[#E5E5E5] text-[#0A0A0A] border border-[#D4D4D4] text-xs font-black rounded-xl shrink-0 cursor-pointer"
              >
                Editar Slides de Portada ({store.banners.length})
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {store.sections.map((sec, idx) => (
                <div
                  key={sec.id}
                  className="p-3.5 rounded-2xl bg-[#F8F8F8] border border-[#E5E5E5] flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-[10px] font-black uppercase tracking-wider text-[#262626]/70">
                      Sección {idx + 1} • {sec.active ? 'Visible' : 'Oculta'}
                    </p>
                    <p className="text-xs font-black text-[#0A0A0A] truncate">{sec.name}</p>
                    <p className="text-[11px] text-[#404040] truncate">
                      {sec.title || sec.content?.marqueeText || 'Sin título'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setEditingSection(sec)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#0A0A0A] hover:bg-[#262626] text-[#FFFFFF] text-[11px] font-black rounded-xl shrink-0 cursor-pointer"
                  >
                    <Pencil className="w-3 h-3" />
                    <span>Editar</span>
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Card 2: Barra Superior y Menú de Navegación */}
          <div className="bg-[#FFFFFF] rounded-3xl border border-[#D4D4D4] p-6 sm:p-7 shadow-xs space-y-4">
            <div>
              <h3 className="font-black uppercase tracking-tight text-base text-[#0A0A0A]">
                2. Barra Superior y Menú de Navegación
              </h3>
              <p className="text-xs text-[#404040]">
                Edita el anuncio superior, país, moneda y todos los enlaces del menú.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label className={labelClass}>Anuncio Superior (separa varios con |)</label>
                <input
                  value={settingsForm.announcement}
                  onChange={(e) => setSettingsForm({ ...settingsForm, announcement: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>País / Ubicación</label>
                <input
                  value={settingsForm.location || ''}
                  onChange={(e) => setSettingsForm({ ...settingsForm, location: e.target.value })}
                  className={inputClass}
                  placeholder="COLOMBIA"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              <div>
                <label className={labelClass}>Enlace 1 (Inicio)</label>
                <input
                  value={settingsForm.navHomeLabel || ''}
                  onChange={(e) => setSettingsForm({ ...settingsForm, navHomeLabel: e.target.value })}
                  className={inputClass}
                  placeholder="Inicio"
                />
              </div>
              <div>
                <label className={labelClass}>Enlace 2 (Catálogo)</label>
                <input
                  value={settingsForm.navStoreLabel || ''}
                  onChange={(e) => setSettingsForm({ ...settingsForm, navStoreLabel: e.target.value })}
                  className={inputClass}
                  placeholder="Tienda"
                />
              </div>
              <div>
                <label className={labelClass}>Enlace 3 (Categorías)</label>
                <input
                  value={settingsForm.navCategoriesLabel || ''}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, navCategoriesLabel: e.target.value })
                  }
                  className={inputClass}
                  placeholder="Categorías"
                />
              </div>
              <div>
                <label className={labelClass}>Enlace 4 (Destacadas)</label>
                <input
                  value={settingsForm.navFeaturedLabel || ''}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, navFeaturedLabel: e.target.value })
                  }
                  className={inputClass}
                  placeholder="Destacadas"
                />
              </div>
              <div>
                <label className={labelClass}>Enlace 5 (Contacto)</label>
                <input
                  value={settingsForm.navContactLabel || ''}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, navContactLabel: e.target.value })
                  }
                  className={inputClass}
                  placeholder="Contacto"
                />
              </div>
            </div>
          </div>

          {/* Card 3: Catálogo, Categorías, Prendas y Botones */}
          <div className="bg-[#FFFFFF] rounded-3xl border border-[#D4D4D4] p-6 sm:p-7 shadow-xs space-y-4">
            <div>
              <h3 className="font-black uppercase tracking-tight text-base text-[#0A0A0A]">
                3. Catálogo, Categorías, Prendas y Botones
              </h3>
              <p className="text-xs text-[#404040]">
                Personaliza filtros, buscador, etiquetas de productos y botones de compra.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className={labelClass}>Pestaña &ldquo;Todas&rdquo;</label>
                <input
                  value={settingsForm.catalogAllTabLabel || ''}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, catalogAllTabLabel: e.target.value })
                  }
                  className={inputClass}
                  placeholder="Todas"
                />
              </div>
              <div>
                <label className={labelClass}>Texto del Buscador</label>
                <input
                  value={settingsForm.catalogSearchPlaceholder || ''}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, catalogSearchPlaceholder: e.target.value })
                  }
                  className={inputClass}
                  placeholder="Buscar referencia o color..."
                />
              </div>
              <div>
                <label className={labelClass}>Enlace &ldquo;Ver todo&rdquo;</label>
                <input
                  value={settingsForm.catalogViewAllLabel || ''}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, catalogViewAllLabel: e.target.value })
                  }
                  className={inputClass}
                  placeholder="Ver todo"
                />
              </div>
              <div>
                <label className={labelClass}>Orden por Defecto</label>
                <input
                  value={settingsForm.catalogSortDefaultLabel || ''}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, catalogSortDefaultLabel: e.target.value })
                  }
                  className={inputClass}
                  placeholder="Ordenar: Destacadas"
                />
              </div>
              <div>
                <label className={labelClass}>Título Sin Resultados</label>
                <input
                  value={settingsForm.catalogEmptyTitle || ''}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, catalogEmptyTitle: e.target.value })
                  }
                  className={inputClass}
                  placeholder="Sin resultados"
                />
              </div>
              <div>
                <label className={labelClass}>Subtítulo Sin Resultados</label>
                <input
                  value={settingsForm.catalogEmptySubtitle || ''}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, catalogEmptySubtitle: e.target.value })
                  }
                  className={inputClass}
                  placeholder="Prueba con otra búsqueda o categoría."
                />
              </div>
              <div>
                <label className={labelClass}>Botón Categorías</label>
                <input
                  value={settingsForm.categoryCtaLabel || ''}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, categoryCtaLabel: e.target.value })
                  }
                  className={inputClass}
                  placeholder="Ver ahora"
                />
              </div>
              <div>
                <label className={labelClass}>Etiqueta Prenda Nueva</label>
                <input
                  value={settingsForm.productNewBadge || ''}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, productNewBadge: e.target.value })
                  }
                  className={inputClass}
                  placeholder="Nuevo"
                />
              </div>
              <div>
                <label className={labelClass}>Etiqueta Agotado</label>
                <input
                  value={settingsForm.productSoldOutBadge || ''}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, productSoldOutBadge: e.target.value })
                  }
                  className={inputClass}
                  placeholder="Agotado"
                />
              </div>
              <div>
                <label className={labelClass}>Botón Agregar Rápido</label>
                <input
                  value={settingsForm.productQuickAddLabel || ''}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, productQuickAddLabel: e.target.value })
                  }
                  className={inputClass}
                  placeholder="+ Agregar al carrito"
                />
              </div>
              <div>
                <label className={labelClass}>Botón Agregar (Detalle)</label>
                <input
                  value={settingsForm.productAddToCartLabel || ''}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, productAddToCartLabel: e.target.value })
                  }
                  className={inputClass}
                  placeholder="Agregar al carrito"
                />
              </div>
              <div>
                <label className={labelClass}>Botón Pedir WhatsApp (Detalle)</label>
                <input
                  value={settingsForm.productWhatsappOrderLabel || ''}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, productWhatsappOrderLabel: e.target.value })
                  }
                  className={inputClass}
                  placeholder="Pedir esta prenda por WhatsApp"
                />
              </div>
              <div>
                <label className={labelClass}>Botón Flotante WhatsApp</label>
                <input
                  value={settingsForm.whatsappFloatLabel || ''}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, whatsappFloatLabel: e.target.value })
                  }
                  className={inputClass}
                  placeholder="WhatsApp"
                />
              </div>
            </div>

            {/* Fondo y recuadro fino de las tarjetas */}
            <div className="pt-4 border-t border-[#E5E5E5] space-y-5">
              {/* Fondo de la tarjeta */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div>
                    <label className={labelClass}>Color de fondo de las tarjetas de prendas</label>
                    <p className="text-[11px] text-[#404040] -mt-1">
                      Cambia el color interno de cada tarjeta para que resalte sobre el fondo de la sección.
                    </p>
                  </div>
                  <input
                    type="color"
                    value={
                      settingsForm.cardBgColor && settingsForm.cardBgColor !== 'transparent'
                        ? settingsForm.cardBgColor
                        : '#FFFFFF'
                    }
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, cardBgColor: e.target.value })
                    }
                    title="Color personalizado para el fondo de tarjeta"
                    className="w-7 h-7 rounded-lg border border-[#D4D4D4] cursor-pointer bg-transparent p-0"
                  />
                </div>

                <div className="flex flex-wrap gap-2">
                  {[
                    { label: 'Transparente (Por defecto)', val: '' },
                    { label: 'Blanco Puro', val: '#FFFFFF' },
                    { label: 'Hueso', val: '#F7F5F0' },
                    { label: 'Arena Suave', val: '#EFECE6' },
                    { label: 'Gris Perla', val: '#F4F4F4' },
                    { label: 'Gris Piedra', val: '#E6E6E6' },
                    { label: 'Grafito', val: '#262626' },
                    { label: 'Negro Mate', val: '#0A0A0A' },
                  ].map((opt) => {
                    const selected = (settingsForm.cardBgColor || '') === opt.val;
                    return (
                      <button
                        key={opt.label}
                        type="button"
                        onClick={() =>
                          setSettingsForm({ ...settingsForm, cardBgColor: opt.val })
                        }
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-[11px] font-bold border transition-all cursor-pointer ${
                          selected
                            ? 'border-[#0A0A0A] ring-2 ring-[#0A0A0A]/20 bg-[#FFFFFF] text-[#0A0A0A]'
                            : 'border-[#D4D4D4] bg-[#FFFFFF] text-[#404040] hover:border-[#0A0A0A]'
                        }`}
                      >
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-[#0A0A0A]/25 shrink-0"
                          style={{
                            background: opt.val
                              ? opt.val
                              : 'repeating-linear-gradient(45deg, #F4F4F4, #F4F4F4 3px, #D4D4D4 3px, #D4D4D4 6px)',
                          }}
                        />
                        <span>{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Recuadro fino */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div>
                    <label className={labelClass}>Recuadro fino de las tarjetas de prendas</label>
                    <p className="text-[11px] text-[#404040] -mt-1">
                      Borde minimalista de 1px que encierra cada prenda sin perder la esencia limpia.
                    </p>
                  </div>
                  <input
                    type="color"
                    value={
                      settingsForm.cardBorderColor && settingsForm.cardBorderColor !== 'none'
                        ? settingsForm.cardBorderColor
                        : '#0A0A0A'
                    }
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, cardBorderColor: e.target.value })
                    }
                    title="Color personalizado para el recuadro"
                    className="w-7 h-7 rounded-lg border border-[#D4D4D4] cursor-pointer bg-transparent p-0"
                  />
                </div>

                <div className="flex flex-wrap gap-2">
                  {[
                    { label: 'Oscuro Fino (Por defecto)', val: '' },
                    { label: 'Negro Fino', val: '#0A0A0A' },
                    { label: 'Grafito Fino', val: '#404040' },
                    { label: 'Gris Medio', val: '#B5B5B5' },
                    { label: 'Gris Perla', val: '#E5E5E5' },
                    { label: 'Arena Fino', val: '#DDD8CE' },
                    { label: 'Blanco Fino', val: '#FFFFFF' },
                    { label: 'Sin recuadro', val: 'none' },
                  ].map((opt) => {
                    const selected = (settingsForm.cardBorderColor || '') === opt.val;
                    return (
                      <button
                        key={opt.label}
                        type="button"
                        onClick={() =>
                          setSettingsForm({ ...settingsForm, cardBorderColor: opt.val })
                        }
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-[11px] font-bold border transition-all cursor-pointer ${
                          selected
                            ? 'border-[#0A0A0A] ring-2 ring-[#0A0A0A]/20 bg-[#FFFFFF] text-[#0A0A0A]'
                            : 'border-[#D4D4D4] bg-[#FFFFFF] text-[#404040] hover:border-[#0A0A0A]'
                        }`}
                      >
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-[#0A0A0A]/25 shrink-0"
                          style={{
                            background:
                              opt.val === 'none'
                                ? 'repeating-linear-gradient(45deg, #F4F4F4, #F4F4F4 3px, #D4D4D4 3px, #D4D4D4 6px)'
                                : opt.val || 'rgba(10, 10, 10, 0.25)',
                          }}
                        />
                        <span>{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Card de Footer, Tienda Virtual y Redes Sociales */}
          <div className="bg-[#FFFFFF] rounded-3xl border border-[#D4D4D4] p-6 sm:p-7 shadow-xs space-y-5">
            <div>
              <h3 className="font-black uppercase tracking-tight text-base text-[#0A0A0A]">
                Footer, Tienda Virtual y Redes Sociales
              </h3>
              <p className="text-xs text-[#404040]">
                Edita todos los textos de la parte inferior de tu página y tus enlaces de redes sociales.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className={labelClass}>Etiqueta Tienda Virtual</label>
                <input
                  value={settingsForm.virtualStoreBadge || ''}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, virtualStoreBadge: e.target.value })
                  }
                  className={inputClass}
                  placeholder="TIENDA 100% VIRTUAL • SIN PUNTO FÍSICO"
                />
              </div>
              <div>
                <label className={labelClass}>Garantía Superior 1</label>
                <input
                  value={settingsForm.footerTrust1 || ''}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, footerTrust1: e.target.value })
                  }
                  className={inputClass}
                  placeholder="Envíos nacionales"
                />
              </div>
              <div>
                <label className={labelClass}>Garantía Superior 2</label>
                <input
                  value={settingsForm.footerTrust2 || ''}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, footerTrust2: e.target.value })
                  }
                  className={inputClass}
                  placeholder="Compra segura por WhatsApp"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Título Columna Navegación</label>
                <input
                  value={settingsForm.footerNavTitle || ''}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, footerNavTitle: e.target.value })
                  }
                  className={inputClass}
                  placeholder="EXPLORAR TIENDA"
                />
              </div>
              <div>
                <label className={labelClass}>Correo de Contacto (Opcional)</label>
                <input
                  value={settingsForm.contactEmail || ''}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, contactEmail: e.target.value })
                  }
                  className={inputClass}
                  placeholder="contacto@kongsttyles.com"
                />
              </div>
            </div>

            <div>
              <label className={labelClass}>Frase Principal del Footer</label>
              <textarea
                rows={2}
                value={settingsForm.footerHeadline || ''}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, footerHeadline: e.target.value })
                }
                className={inputClass}
                placeholder="MODA COLOMBIANA.&#10;ESTILO QUE PERDURA."
              />
            </div>

            <div>
              <label className={labelClass}>Descripción del Footer</label>
              <textarea
                rows={2}
                value={settingsForm.footerDescription || ''}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, footerDescription: e.target.value })
                }
                className={inputClass}
                placeholder="Operamos de forma 100% virtual con envíos seguros a toda Colombia..."
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Título Sección Redes</label>
                <input
                  value={settingsForm.footerSocialTitle || ''}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, footerSocialTitle: e.target.value })
                  }
                  className={inputClass}
                  placeholder="CONECTA CON NOSOTROS"
                />
              </div>
              <div>
                <label className={labelClass}>Subtítulo Sección Redes</label>
                <input
                  value={settingsForm.footerSocialSubtitle || ''}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, footerSocialSubtitle: e.target.value })
                  }
                  className={inputClass}
                  placeholder="Síguenos en redes para ver nuevos ingresos..."
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-[#E5E5E5]">
              <div>
                <label className={labelClass}>Instagram URL</label>
                <input
                  value={settingsForm.instagramUrl || ''}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, instagramUrl: e.target.value })
                  }
                  className={inputClass}
                  placeholder="https://instagram.com/..."
                />
                <input
                  value={settingsForm.instagramHandle || ''}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, instagramHandle: e.target.value })
                  }
                  className={`${inputClass} mt-1.5`}
                  placeholder="@usuario"
                />
              </div>
              <div>
                <label className={labelClass}>TikTok URL</label>
                <input
                  value={settingsForm.tiktokUrl || ''}
                  onChange={(e) => setSettingsForm({ ...settingsForm, tiktokUrl: e.target.value })}
                  className={inputClass}
                  placeholder="https://tiktok.com/@..."
                />
                <input
                  value={settingsForm.tiktokHandle || ''}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, tiktokHandle: e.target.value })
                  }
                  className={`${inputClass} mt-1.5`}
                  placeholder="@usuario"
                />
              </div>
              <div>
                <label className={labelClass}>Facebook URL</label>
                <input
                  value={settingsForm.facebookUrl || ''}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, facebookUrl: e.target.value })
                  }
                  className={inputClass}
                  placeholder="https://facebook.com/..."
                />
                <input
                  value={settingsForm.facebookHandle || ''}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, facebookHandle: e.target.value })
                  }
                  className={`${inputClass} mt-1.5`}
                  placeholder="Nombre de página"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-[#E5E5E5]">
              <div>
                <label className={labelClass}>Texto Botón WhatsApp Footer</label>
                <input
                  value={settingsForm.footerWhatsappText || ''}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, footerWhatsappText: e.target.value })
                  }
                  className={inputClass}
                  placeholder="Atención directa por WhatsApp"
                />
              </div>
              <div>
                <label className={labelClass}>Texto Envíos (Pie inferior)</label>
                <input
                  value={settingsForm.footerShippingText || ''}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, footerShippingText: e.target.value })
                  }
                  className={inputClass}
                  placeholder="Colombia • Envíos a todo el país"
                />
              </div>
              <div>
                <label className={labelClass}>Texto Copyright</label>
                <input
                  value={settingsForm.footerCopyright || ''}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, footerCopyright: e.target.value })
                  }
                  className={inputClass}
                  placeholder="Todos los derechos reservados."
                />
              </div>
            </div>

            <div className="pt-4 border-t border-[#E5E5E5] flex justify-end">
              <button
                disabled={savingSettings}
                className="inline-flex items-center gap-2 px-7 py-3 bg-[#262626] hover:bg-[#000000] text-[#FFFFFF] text-xs sm:text-sm font-black rounded-xl cursor-pointer transition-all shadow-md"
              >
                {savingSettings ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Check className="w-4 h-4" />
                )}
                <span>Guardar Todos los Textos</span>
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Modales */}
      {editingProduct && (
        <Modal
          title={editingProduct === 'new' ? 'Nueva Prenda / Producto' : 'Editar Prenda / Producto'}
          onClose={() => setEditingProduct(null)}
        >
          <ProductForm
            initial={editingProduct === 'new' ? null : editingProduct}
            categories={store.categories}
            defaultPromoIncrement={store.settings.promoDefaultIncrement ?? 35000}
            currencySymbol={store.settings.currencySymbol}
            onSave={saveProduct}
            onClose={() => setEditingProduct(null)}
          />
        </Modal>
      )}

      {editingCategory && (
        <Modal
          title={editingCategory === 'new' ? 'Nueva Categoría' : 'Editar Categoría'}
          onClose={() => setEditingCategory(null)}
        >
          <CategoryForm
            initial={editingCategory === 'new' ? null : editingCategory}
            onSave={saveCategory}
            onClose={() => setEditingCategory(null)}
          />
        </Modal>
      )}

      {editingBanner && (
        <Modal
          title={editingBanner === 'new' ? 'Nuevo Slide del Carrusel' : 'Editar Slide'}
          onClose={() => setEditingBanner(null)}
        >
          <BannerForm
            initial={editingBanner === 'new' ? null : editingBanner}
            onSave={saveBanner}
            onClose={() => setEditingBanner(null)}
          />
        </Modal>
      )}

      {editingSection && (
        <Modal
          title={`Editar Sección: ${editingSection.name}`}
          onClose={() => setEditingSection(null)}
        >
          <SectionForm
            initial={editingSection}
            onSave={saveSection}
            onClose={() => setEditingSection(null)}
          />
        </Modal>
      )}

      {addingSection && (
        <Modal title="Agregar Nueva Sección a la Tienda" onClose={() => setAddingSection(false)}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {ADDABLE_SECTIONS.map((type) => {
              const tpl = SECTION_TEMPLATES[type];
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => addSection(type)}
                  className="p-4 rounded-2xl bg-[#F4F4F4] hover:bg-[#0A0A0A] hover:text-[#FFFFFF] border border-[#D4D4D4] text-left transition-colors cursor-pointer group"
                >
                  <p className="text-xs font-black uppercase tracking-wide">{tpl.label}</p>
                  <p className="text-[11px] opacity-75 mt-1">{tpl.hint}</p>
                </button>
              );
            })}
          </div>
        </Modal>
      )}

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className={`fixed bottom-5 right-5 z-[60] px-5 py-3 rounded-2xl text-xs sm:text-sm font-black shadow-2xl border ${
            toast.type === 'ok'
              ? 'bg-[#0A0A0A] border-[#25D366] text-[#FFFFFF]'
              : 'bg-[#E11D48] border-[#FFE4E6] text-[#FFFFFF]'
          }`}
        >
          {toast.msg}
        </div>
      )}
    </div>
  );
}