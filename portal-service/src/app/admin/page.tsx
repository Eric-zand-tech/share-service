'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ChevronDown,
  ChevronRight,
  Database,
  Edit3,
  Eye,
  Film,
  FolderTree,
  Globe,
  HelpCircle,
  Home,
  Image as ImageIcon,
  Layers,
  LogOut,
  Mail,
  Menu,
  Package,
  Plus,
  Radio,
  RefreshCw,
  ShieldCheck,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { API_BASE } from '@/lib/api';
import {
  formatMoney,
  getLowestPriceTier,
  type Currency,
  type Product,
  type ProductMedia,
  type ProductPriceTier,
  type ProductSku,
  type ProductStatus,
} from '@/lib/types';
import { MarkdownRenderer } from '@/components/MarkdownRenderer';
import { AdminAnalyticsPanel } from '@/components/admin/AdminAnalyticsPanel';
import {
  AdminCategoriesPanel,
  AdminCertificationsPanel,
  AdminProtocolsPanel,
  type CategoryRecord,
  type CertificationRecord,
  type ProtocolRecord,
} from '@/components/admin/AdminCatalogMetaPanel';
import { AdminEmailPanel } from '@/components/admin/AdminEmailPanel';
import { AdminFaqPanel } from '@/components/admin/AdminFaqPanel';
import { AdminProductPreviewModal } from '@/components/admin/AdminProductPreviewModal';
import { ConfirmModal } from '@/components/admin/ConfirmModal';

interface DashboardData {
  kpis: {
    totalProducts: number;
    totalSkus: number;
    totalMailAccounts: number;
    totalInquiryEmails: number;
    totalClicks: number;
    totalVisits: number;
  };
}

type AdminTab =
  | 'home'
  | 'products'
  | 'faqs'
  | 'categories'
  | 'protocols'
  | 'certifications'
  | 'email';

function defaultSku(skuPrefix = 'AUR-NEW'): ProductSku {
  return {
    skuCode: `${skuPrefix}-STD`,
    priceTiers: [
      { minQty: 100, maxQty: 499, unitPrice: 12.5, currency: 'USD' },
      { minQty: 500, maxQty: 999, unitPrice: 10.8, currency: 'USD' },
      { minQty: 1000, maxQty: null, unitPrice: 9.2, currency: 'USD' },
    ],
  };
}

function resolveMediaUrl(url: string): string {
  return url.startsWith('http') || url.startsWith('/images/') ? url : `${API_BASE}${url}`;
}

export default function AdminPortalPage() {
  const [authenticated, setAuthenticated] = useState(false);
  const [adminEmail, setAdminEmail] = useState('lmdreamfree@163.com');
  const [ottStep, setOttStep] = useState<'email' | 'token'>('email');
  const [ottTokenInput, setOttTokenInput] = useState('');
  const [ottInfo, setOttInfo] = useState('');
  const [authError, setAuthError] = useState('');
  const ottLoginAttemptedRef = useRef(false);

  const [tab, setTab] = useState<AdminTab>('home');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [metaMenuOpen, setMetaMenuOpen] = useState(true);
  const [showPagePreview, setShowPagePreview] = useState(false);
  const [viewingProduct, setViewingProduct] = useState<Product | null>(null);
  const [confirmState, setConfirmState] = useState<{
    title: string;
    description: string;
    confirmLabel: string;
    tone: 'danger' | 'warning';
    action: () => Promise<void>;
  } | null>(null);
  const [confirmLoading, setConfirmLoading] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [protocolFilter, setProtocolFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [titleQuery, setTitleQuery] = useState<string>('');
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<CategoryRecord[]>([]);
  const [protocols, setProtocols] = useState<ProtocolRecord[]>([]);
  const [certifications, setCertifications] = useState<CertificationRecord[]>([]);
  const [loading, setLoading] = useState(false);

  // Create / Edit Product State (categoryId + 9 Images with altSource + 1 Video with altSource + protocolIds + certificationIds + variants)
  const [editing, setEditing] = useState<Product | null>(null);
  const [creating, setCreating] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [form, setForm] = useState({
    categoryId: 0,
    title: '',
    summary: '',
    seoTitle: '',
    seoDescription: '',
    altSource: '',
    images: [] as ProductMedia[],
    video: null as ProductMedia | null,
    skus: [defaultSku()] as ProductSku[],
    richContentMd: '',
    protocolIds: [] as number[],
    certificationIds: [] as number[],
    status: 'ACTIVE' as ProductStatus,
  });
  const [saveMessage, setSaveMessage] = useState('');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const magicOtt = params.get('ott');
    if (magicOtt) {
      if (ottLoginAttemptedRef.current) {
        return;
      }
      ottLoginAttemptedRef.current = true;
      window.history.replaceState({}, '', '/admin');
      const body = new URLSearchParams({ token: magicOtt.trim() });
      fetch(`${API_BASE}/api/auth/ott/login`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: body.toString(),
      })
        .then((res) => {
          if (res.ok) {
            setAuthenticated(true);
          } else {
            setAuthError('Magic link token is invalid or expired. Please request a new one.');
          }
        })
        .catch(() => setAuthError('Cannot reach backend OTT login endpoint.'));
      return;
    }
    if (ottLoginAttemptedRef.current) {
      return;
    }
    fetch(`${API_BASE}/api/admin/me`, { credentials: 'include' })
      .then((res) => {
        if (res.ok) {
          setAuthenticated(true);
        }
      })
      .catch(() => {});
  }, []);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const opts: RequestInit = { credentials: 'include' };
      const [dRes, pRes, cRes, prRes, certRes] = await Promise.all([
        fetch(`${API_BASE}/api/admin/dashboard`, opts),
        fetch(`${API_BASE}/api/admin/products`, opts),
        fetch(`${API_BASE}/api/admin/categories`, opts),
        fetch(`${API_BASE}/api/admin/protocols`, opts),
        fetch(`${API_BASE}/api/admin/certifications`, opts),
      ]);
      if (dRes.status === 401) {
        setAuthenticated(false);
        return;
      }
      setDashboard(await dRes.json());
      setProducts((await pRes.json()) || []);
      setCategories((await cRes.json()) || []);
      setProtocols((await prRes.json()) || []);
      setCertifications((await certRes.json()) || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authenticated) loadAll();
  }, [authenticated, loadAll]);

  const handleRequestOtt = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setOttInfo('');
    try {
      const body = new URLSearchParams({ username: adminEmail.trim().toLowerCase() });
      const res = await fetch(`${API_BASE}/api/auth/ott/generate`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: body.toString(),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Failed to send One-Time Token.');
        return;
      }
      setOttStep('token');
      setOttInfo(`One-Time Login Link sent to ${data.email} (valid until ${data.expiresAt}).`);
    } catch {
      setAuthError('Cannot reach Spring Boot OTT backend at ' + API_BASE);
    }
  };

  const handleVerifyOtt = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    try {
      const body = new URLSearchParams({ token: ottTokenInput.trim() });
      const res = await fetch(`${API_BASE}/api/auth/ott/login`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: body.toString(),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Invalid or expired One-Time Token.');
        return;
      }
      setAuthenticated(true);
    } catch {
      setAuthError('Cannot verify OTT token.');
    }
  };

  const openCreate = () => {
    setEditing(null);
    setCreating(true);
    setSaveMessage('');
    setForm({
      categoryId: categories[0]?.id || 0,
      title: '',
      summary: '',
      seoTitle: '',
      seoDescription: '',
      altSource:
        'AI_ENTITY: AURAON Smart Device | VOLTAGE: 110-240V AC | PROTOCOLS: Matter 1.3, Local MQTT | CLOUD_REQUIRED: No | OEM_WHOLESALE: Tiered batch pricing.',
      images: [],
      video: null,
      skus: [defaultSku()],
      richContentMd:
        '## Product Highlights\n\n- **Local-First Control**: Works offline via `Matter 1.3` and `MQTT`.\n- **OEM / ODM Ready**: Custom logo, packaging, and firmware.\n\n| Parameter | Value |\n| :--- | :--- |\n| Input Voltage | 110–240V AC |\n| Max Load | 16A / 3680W |',
      protocolIds: protocols.slice(0, 2).map((p) => p.id),
      certificationIds: certifications.slice(0, 2).map((c) => c.id),
      status: 'ACTIVE',
    });
  };

  const openEdit = (p: Product) => {
    setCreating(false);
    setEditing(p);
    setSaveMessage('');
    setForm({
      categoryId: p.categoryId || categories[0]?.id || 0,
      title: p.title,
      summary: p.summary,
      seoTitle: p.seoTitle,
      seoDescription: p.seoDescription,
      altSource: p.altSource || '',
      images: (p.images || []).slice(0, 9),
      video: p.video || null,
      skus:
        p.skus && p.skus.length > 0
          ? p.skus
          : [defaultSku(`AUR-P${p.id}`)],
      richContentMd: p.richContentMd || '',
      protocolIds: (p.protocols || []).map((pr) => pr.id),
      certificationIds: (p.certifications || []).map((c) => c.id),
      status: p.status,
    });
  };

  const uploadMediaFile = async (file: File): Promise<string | null> => {
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch(`${API_BASE}/api/admin/upload`, {
        method: 'POST',
        credentials: 'include',
        body: formData,
      });
      const data = await res.json();
      if (res.ok && data.url) {
        return data.url;
      }
      setSaveMessage(data.error || 'OSS media upload failed');
      return null;
    } catch {
      setSaveMessage('OSS media upload request failed');
      return null;
    }
  };

  const uploadMediaBatch = async (files: File[]): Promise<string[]> => {
    try {
      const formData = new FormData();
      for (const file of files) {
        formData.append('files', file);
      }
      const res = await fetch(`${API_BASE}/api/admin/upload/batch`, {
        method: 'POST',
        credentials: 'include',
        body: formData,
      });
      const data = await res.json();
      if (res.ok && Array.isArray(data)) {
        return data.map((item: { url: string }) => item.url).filter(Boolean);
      }
      setSaveMessage(data.error || 'OSS batch media upload failed');
      return [];
    } catch {
      setSaveMessage('OSS batch media upload request failed');
      return [];
    }
  };

  const handleImageFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (!files.length || !authenticated) return;
    const remaining = 9 - form.images.length;
    if (remaining <= 0) {
      setSaveMessage('Maximum 9 product images allowed.');
      return;
    }
    setUploadingImage(true);
    setSaveMessage('');
    try {
      const urls = await uploadMediaBatch(files.slice(0, remaining));
      if (urls.length) {
        const uploaded: ProductMedia[] = urls.map((url, idx) => ({
          mediaType: 'IMAGE',
          url,
          altSource: '',
          sortOrder: form.images.length + idx,
        }));
        setForm((prev) => ({ ...prev, images: [...prev.images, ...uploaded].slice(0, 9) }));
      }
    } finally {
      setUploadingImage(false);
    }
  };

  const handleVideoFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !authenticated) return;
    setUploadingVideo(true);
    setSaveMessage('');
    try {
      const url = await uploadMediaFile(file);
      if (url) {
        setForm((prev) => ({
          ...prev,
          video: {
            mediaType: 'VIDEO',
            url,
            altSource: prev.video?.altSource || '',
            sortOrder: 0,
          },
        }));
      }
    } finally {
      setUploadingVideo(false);
    }
  };

  const addVariant = () => {
    setForm((prev) => ({
      ...prev,
      skus: [
        ...prev.skus,
        defaultSku(`AUR-V${prev.skus.length + 1}`),
      ],
    }));
  };

  const removeVariant = (vIdx: number) => {
    setForm((prev) => ({
      ...prev,
      skus: prev.skus.filter((_, idx) => idx !== vIdx),
    }));
  };

  const updateVariant = (vIdx: number, patch: Partial<ProductSku>) => {
    setForm((prev) => ({
      ...prev,
      skus: prev.skus.map((v, idx) => (idx === vIdx ? { ...v, ...patch } : v)),
    }));
  };

  const addPriceTier = (vIdx: number) => {
    setForm((prev) => ({
      ...prev,
      skus: prev.skus.map((v, idx) => {
        if (idx !== vIdx) return v;
        const last = v.priceTiers[v.priceTiers.length - 1];
        const nextMin = last ? (last.maxQty ? last.maxQty + 1 : last.minQty * 2) : 100;
        const nextPrice = last ? Math.max(0.01, Number((last.unitPrice * 0.9).toFixed(2))) : 10;
        return {
          ...v,
          priceTiers: [
            ...v.priceTiers,
            { minQty: nextMin, maxQty: null, unitPrice: nextPrice, currency: last?.currency || 'USD' },
          ],
        };
      }),
    }));
  };

  const removePriceTier = (vIdx: number, tIdx: number) => {
    setForm((prev) => ({
      ...prev,
      skus: prev.skus.map((v, idx) =>
        idx === vIdx ? { ...v, priceTiers: v.priceTiers.filter((_, j) => j !== tIdx) } : v
      ),
    }));
  };

  const updatePriceTier = (vIdx: number, tIdx: number, patch: Partial<ProductPriceTier>) => {
    setForm((prev) => ({
      ...prev,
      skus: prev.skus.map((v, idx) =>
        idx === vIdx
          ? {
              ...v,
              priceTiers: v.priceTiers.map((t, j) => (j === tIdx ? { ...t, ...patch } : t)),
            }
          : v
      ),
    }));
  };

  const toggleId = (field: 'protocolIds' | 'certificationIds', id: number) => {
    setForm((prev) => {
      const exists = prev[field].includes(id);
      return {
        ...prev,
        [field]: exists ? prev[field].filter((v) => v !== id) : [...prev[field], id],
      };
    });
  };

  const fetchFilteredProducts = useCallback(
    async (overrides?: {
      categoryId?: string;
      protocol?: string;
      status?: string;
      q?: string;
    }) => {
      const cat = overrides?.categoryId ?? categoryFilter;
      const proto = overrides?.protocol ?? protocolFilter;
      const st = overrides?.status ?? statusFilter;
      const q = overrides?.q ?? titleQuery;
      const qs = new URLSearchParams();
      if (cat && cat !== 'ALL') qs.set('categoryId', cat);
      if (proto && proto !== 'ALL') qs.set('protocol', proto);
      if (st && st !== 'ALL') qs.set('status', st);
      if (q.trim()) qs.set('q', q.trim());
      const res = await fetch(
        `${API_BASE}/api/admin/products${qs.toString() ? `?${qs.toString()}` : ''}`,
        { credentials: 'include' }
      );
      if (res.ok) {
        setProducts((await res.json()) || []);
      }
    },
    [categoryFilter, protocolFilter, statusFilter, titleQuery]
  );

  const saveProductWithStatus = async (targetStatus: ProductStatus) => {
    if (!authenticated) return;
    setSaveMessage('');
    if (!form.categoryId) {
      setSaveMessage('Please select a product category.');
      return;
    }
    if (!form.title.trim()) {
      setSaveMessage('Please enter a product title.');
      return;
    }

    const mediaPayload: ProductMedia[] = [
      ...form.images.map((img, idx) => ({
        mediaType: 'IMAGE' as const,
        url: img.url,
        altSource: img.altSource || '',
        sortOrder: idx,
      })),
      ...(form.video && form.video.url.trim()
        ? [
            {
              mediaType: 'VIDEO' as const,
              url: form.video.url.trim(),
              altSource: form.video.altSource || '',
              sortOrder: 0,
            },
          ]
        : []),
    ];

    const payload = {
      categoryId: form.categoryId,
      title: form.title,
      summary: form.summary,
      richContentMd: form.richContentMd,
      seoTitle: form.seoTitle,
      seoDescription: form.seoDescription,
      altSource: form.altSource,
      status: targetStatus,
      media: mediaPayload,
      protocolIds: form.protocolIds,
      certificationIds: form.certificationIds,
      skus: form.skus.map((v, idx) => ({
        skuCode: v.skuCode,
        sortOrder: idx + 1,
        priceTiers: v.priceTiers.map((t) => ({
          minQty: Number(t.minQty) || 1,
          maxQty: t.maxQty ? Number(t.maxQty) : null,
          unitPrice: Number(t.unitPrice),
          currency: t.currency || 'USD',
        })),
      })),
    };

    const url = editing ? `${API_BASE}/api/admin/products/${editing.id}` : `${API_BASE}/api/admin/products`;
    const method = editing ? 'PUT' : 'POST';

    const res = await fetch(url, {
      method,
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      setSaveMessage(`Error: ${data.error || 'Failed to save product'}`);
      return;
    }
    setEditing(null);
    setCreating(false);
    await loadAll();
    await fetchFilteredProducts();
  };

  const saveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveProductWithStatus('ACTIVE');
  };

  const requestDeleteProduct = (p: Product) => {
    setConfirmState({
      title: '确认删除商品',
      description: `确定要永久删除商品「${p.title}」及其全部图片、视频、SKU 与批次阶梯价吗？此操作不可撤销。`,
      confirmLabel: '确认删除',
      tone: 'danger',
      action: async () => {
        await fetch(`${API_BASE}/api/admin/products/${p.id}`, {
          method: 'DELETE',
          credentials: 'include',
        });
        await loadAll();
        await fetchFilteredProducts();
      },
    });
  };

  const changeProductStatus = async (p: Product, status: ProductStatus) => {
    if (!authenticated) return;
    const execute = async () => {
      const res = await fetch(`${API_BASE}/api/admin/products/${p.id}/status`, {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        await loadAll();
        await fetchFilteredProducts();
      }
    };
    if (status === 'ARCHIVED') {
      setConfirmState({
        title: '确认下架商品',
        description: `确定要下架商品「${p.title}」吗？下架后前台独立站将不再展示该商品。`,
        confirmLabel: '确认下架',
        tone: 'warning',
        action: execute,
      });
      return;
    }
    await execute();
  };

  if (!authenticated) {
    return (
      <div className="min-h-screen bg-[#f5f5f7] flex items-center justify-center p-4">
        <div className="w-full max-w-md rounded-3xl bg-white p-8 border border-black/8 shadow-sm space-y-5">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-lg tracking-tight">AURAON Admin · Email OTT</span>
            <Link href="/" className="text-xs text-[#0071e3] hover:underline">
              ← Storefront
            </Link>
          </div>
          <p className="text-xs text-[#6e6e73] leading-relaxed">
            Passwordless One-Time Token (OTT) authentication backed by Spring Security &amp; Redis. Enter your registered admin email to receive a single-use login link.
          </p>

          {ottStep === 'email' ? (
            <form onSubmit={handleRequestOtt} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#6e6e73] mb-1">Admin Email</label>
                <input
                  type="email"
                  required
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#f5f5f7] text-sm outline-none focus:ring-2 focus:ring-[#0071e3]"
                />
              </div>
              {authError && <div className="text-xs text-red-600 bg-red-50 p-3 rounded-xl">{authError}</div>}
              <button type="submit" className="apple-pill-primary w-full py-3 text-sm cursor-pointer">
                Send One-Time Login Link (OTT)
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtt} className="space-y-4">
              {ottInfo && <div className="text-xs text-[#16a34a] bg-emerald-50 p-3 rounded-xl">{ottInfo}</div>}
              <div>
                <label className="block text-xs font-medium text-[#6e6e73] mb-1">One-Time Token</label>
                <input
                  required
                  value={ottTokenInput}
                  onChange={(e) => setOttTokenInput(e.target.value)}
                  placeholder="Paste single-use token from email or server console"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#f5f5f7] font-mono text-sm outline-none focus:ring-2 focus:ring-[#0071e3]"
                />
              </div>
              {authError && <div className="text-xs text-red-600 bg-red-50 p-3 rounded-xl">{authError}</div>}
              <button type="submit" className="apple-pill-primary w-full py-3 text-sm cursor-pointer">
                Verify Token &amp; Sign In
              </button>
              <button
                type="button"
                onClick={() => setOttStep('email')}
                className="w-full text-xs text-[#6e6e73] hover:text-[#1d1d1f] cursor-pointer"
              >
                ← Use another email
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  const filteredProducts = products;

  const isMetaSubTab = tab === 'categories' || tab === 'protocols' || tab === 'certifications';

  const metaSubItems: {
    id: AdminTab;
    label: string;
    icon: typeof FolderTree;
    badge: number;
  }[] = [
    { id: 'categories', label: '分类管理', icon: FolderTree, badge: categories.length },
    { id: 'protocols', label: '协议管理', icon: Radio, badge: protocols.length },
    { id: 'certifications', label: '证书管理', icon: ShieldCheck, badge: certifications.length },
  ];

  const breadcrumbParts = (() => {
    switch (tab) {
      case 'home':
        return ['Admin', '首页'];
      case 'products':
        return ['Admin', '商品管理 Products'];
      case 'faqs':
        return ['Admin', 'FAQ 管理'];
      case 'categories':
        return ['Admin', '基础配置', '分类管理'];
      case 'protocols':
        return ['Admin', '基础配置', '协议管理'];
      case 'certifications':
        return ['Admin', '基础配置', '证书管理'];
      case 'email':
        return ['Admin', '邮箱与询价 Mail'];
    }
  })();

  const previewProduct: Product = {
    id: editing?.id ?? 0,
    categoryId: form.categoryId,
    categoryName: categories.find((c) => c.id === form.categoryId)?.name || '未选分类',
    title: form.title,
    summary: form.summary,
    richContentMd: form.richContentMd,
    seoTitle: form.seoTitle,
    seoDescription: form.seoDescription,
    altSource: form.altSource,
    status: form.status,
    images: form.images,
    video: form.video,
    protocols: protocols.filter((pr) => form.protocolIds.includes(pr.id)),
    certifications: certifications.filter((c) => form.certificationIds.includes(c.id)),
    skus: form.skus,
    createdAt: '',
    updatedAt: '',
  };

  const handleSignOut = async () => {
    await fetch(`${API_BASE}/api/auth/logout`, {
      method: 'POST',
      credentials: 'include',
    }).catch(() => {});
    setAuthenticated(false);
    setOttStep('email');
  };

  return (
    <div className="min-h-screen bg-[#f5f5f7] flex">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Left Sidebar Navigation */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-[#161618] text-[#f5f5f7] flex flex-col border-r border-white/10 transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand */}
        <div className="h-14 px-5 flex items-center justify-between border-b border-white/10 shrink-0">
          <div className="flex items-center gap-2.5">
            <span className="w-7 h-7 rounded-lg bg-[#0071e3] text-white inline-flex items-center justify-center text-xs font-bold">
              A
            </span>
            <div>
              <div className="text-sm font-semibold tracking-tight text-white leading-none">
                AURAON Admin
              </div>
              <div className="text-[10px] text-[#86868b] mt-0.5">Management Console</div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1 rounded-lg text-[#a1a1a6] hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Grouped Menu with Collapsible 2nd-Level Submenu */}
        <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-5">
          {/* 首页（访问统计 + 概览指标） */}
          <div>
            <button
              type="button"
              onClick={() => {
                setTab('home');
                setSidebarOpen(false);
              }}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-medium transition cursor-pointer ${
                tab === 'home'
                  ? 'bg-[#0071e3] text-white shadow-xs'
                  : 'text-[#a1a1a6] hover:bg-white/[0.06] hover:text-white'
              }`}
            >
              <Home className="w-4 h-4 shrink-0" />
              <span>首页 Home</span>
            </button>
          </div>

          {/* Catalog */}
          <div className="space-y-1">
            <div className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-wider text-[#6e6e73]">
              Catalog
            </div>

            <button
              type="button"
              onClick={() => {
                setTab('products');
                setSidebarOpen(false);
              }}
              className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-xs font-medium transition cursor-pointer ${
                tab === 'products'
                  ? 'bg-[#0071e3] text-white shadow-xs'
                  : 'text-[#a1a1a6] hover:bg-white/[0.06] hover:text-white'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Package className="w-4 h-4 shrink-0" />
                <span>商品管理 Products</span>
              </span>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-mono ${
                  tab === 'products' ? 'bg-white/20 text-white' : 'bg-white/10 text-[#a1a1a6]'
                }`}
              >
                {products.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setTab('faqs');
                setSidebarOpen(false);
              }}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-medium transition cursor-pointer ${
                tab === 'faqs'
                  ? 'bg-[#0071e3] text-white shadow-xs'
                  : 'text-[#a1a1a6] hover:bg-white/[0.06] hover:text-white'
              }`}
            >
              <HelpCircle className="w-4 h-4 shrink-0" />
              <span>FAQ 管理</span>
            </button>

            {/* Collapsible Parent: 基础配置 (分类 / 协议 / 证书 3 个二级菜单) */}
            <div>
              <button
                type="button"
                onClick={() => setMetaMenuOpen((prev) => !prev)}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-xs font-medium transition cursor-pointer ${
                  isMetaSubTab
                    ? 'bg-white/[0.08] text-white'
                    : 'text-[#a1a1a6] hover:bg-white/[0.06] hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Database className="w-4 h-4 shrink-0" />
                  <span>基础配置 Catalog Meta</span>
                </span>
                {metaMenuOpen ? (
                  <ChevronDown className="w-3.5 h-3.5 text-[#86868b]" />
                ) : (
                  <ChevronRight className="w-3.5 h-3.5 text-[#86868b]" />
                )}
              </button>

              {metaMenuOpen && (
                <div className="mt-1 ml-4 pl-3 border-l border-white/10 space-y-1">
                  {metaSubItems.map((sub) => {
                    const SubIcon = sub.icon;
                    const active = tab === sub.id;
                    return (
                      <button
                        key={sub.id}
                        type="button"
                        onClick={() => {
                          setTab(sub.id);
                          setSidebarOpen(false);
                        }}
                        className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-medium transition cursor-pointer ${
                          active
                            ? 'bg-[#0071e3] text-white shadow-xs'
                            : 'text-[#a1a1a6] hover:bg-white/[0.06] hover:text-white'
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <SubIcon className="w-3.5 h-3.5 shrink-0" />
                          <span>{sub.label}</span>
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-mono ${
                            active ? 'bg-white/20 text-white' : 'bg-white/10 text-[#a1a1a6]'
                          }`}
                        >
                          {sub.badge}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Operations */}
          <div className="space-y-1">
            <div className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-wider text-[#6e6e73]">
              Operations
            </div>
            <button
              type="button"
              onClick={() => {
                setTab('email');
                setSidebarOpen(false);
              }}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-medium transition cursor-pointer ${
                tab === 'email'
                  ? 'bg-[#0071e3] text-white shadow-xs'
                  : 'text-[#a1a1a6] hover:bg-white/[0.06] hover:text-white'
              }`}
            >
              <Mail className="w-4 h-4 shrink-0" />
              <span>邮箱与询价 Mail</span>
            </button>
          </div>
        </nav>

        {/* Sidebar Footer */}
        <div className="p-3 border-t border-white/10 space-y-1.5 shrink-0">
          <Link
            href="/"
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-[#a1a1a6] hover:bg-white/[0.06] hover:text-white transition"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" />
            <span>返回独立站前台</span>
          </Link>
          <button
            type="button"
            onClick={handleSignOut}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-red-400 hover:bg-red-500/10 hover:text-red-300 transition cursor-pointer"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span>退出登录 Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Right Main Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Action & Breadcrumb Header */}
        <header className="h-14 bg-white border-b border-black/[0.06] sticky top-0 z-20 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-1.5 rounded-lg hover:bg-[#f5f5f7] text-[#1d1d1f] cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-xs text-[#6e6e73] truncate">
              {breadcrumbParts.map((part, idx) => (
                <span key={part} className="flex items-center gap-2">
                  {idx > 0 && <span>/</span>}
                  <span className={idx === breadcrumbParts.length - 1 ? 'font-semibold text-[#1d1d1f]' : ''}>
                    {part}
                  </span>
                </span>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {tab === 'products' && !creating && !editing && (
              <button
                type="button"
                onClick={openCreate}
                className="apple-pill-primary px-3.5 py-1.5 text-xs cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add Product
              </button>
            )}
            <button
              type="button"
              onClick={() => loadAll()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#f5f5f7] hover:bg-black/10 text-xs font-medium text-[#1d1d1f] cursor-pointer"
              title="Refresh data"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <span className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#f5f5f7] text-[11px] font-mono text-[#6e6e73]">
              <Globe className="w-3 h-3 text-[#0071e3]" />
              {adminEmail}
            </span>
          </div>
        </header>

        {/* Main Workspace */}
        <main className="flex-1 p-4 sm:p-6 max-w-[1400px] w-full mx-auto">

        {/* HOME TAB (运营概览 KPI + 访问统计) */}
        {tab === 'home' && (
          <div className="space-y-6">
            {dashboard && (
              <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
                <div className="rounded-3xl bg-white p-5 border border-black/5">
                  <div className="text-xs text-[#6e6e73]">Published Products</div>
                  <div className="text-2xl font-semibold text-[#1d1d1f] mt-1">{dashboard.kpis.totalProducts}</div>
                </div>
                <div className="rounded-3xl bg-white p-5 border border-black/5">
                  <div className="text-xs text-[#6e6e73]">Product SKUs</div>
                  <div className="text-2xl font-semibold text-[#1d1d1f] mt-1">{dashboard.kpis.totalSkus}</div>
                </div>
                <div className="rounded-3xl bg-white p-5 border border-black/5">
                  <div className="text-xs text-[#6e6e73]">Product Inquiry Emails</div>
                  <div className="text-2xl font-semibold text-[#0071e3] mt-1">{dashboard.kpis.totalInquiryEmails}</div>
                </div>
                <div className="rounded-3xl bg-white p-5 border border-black/5">
                  <div className="text-xs text-[#6e6e73]">Total Site Visits</div>
                  <div className="text-2xl font-semibold text-[#1d1d1f] mt-1">{dashboard.kpis.totalVisits}</div>
                </div>
                <div className="rounded-3xl bg-white p-5 border border-black/5">
                  <div className="text-xs text-[#6e6e73]">Mail Accounts</div>
                  <div className="text-2xl font-semibold text-[#16a34a] mt-1">{dashboard.kpis.totalMailAccounts}</div>
                </div>
              </div>
            )}
            <AdminAnalyticsPanel />
          </div>
        )}

        {/* PRODUCTS TAB */}
        {tab === 'products' && (
          <div className="space-y-6">
            {/* Multi-Condition Query Filter Bar */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                fetchFilteredProducts();
              }}
              className="rounded-2xl bg-white p-4 border border-black/5 flex flex-wrap items-end gap-3 text-xs"
            >
              <div className="flex-1 min-w-[200px]">
                <label className="block text-[11px] font-medium text-[#6e6e73] mb-1">
                  商品标题 / SKU（模糊查询）
                </label>
                <input
                  value={titleQuery}
                  onChange={(e) => setTitleQuery(e.target.value)}
                  placeholder="输入商品标题或 SKU 关键字..."
                  className="w-full px-3 py-2 rounded-xl bg-[#f5f5f7] outline-none focus:ring-2 focus:ring-[#0071e3]"
                />
              </div>

              <div className="min-w-[160px]">
                <label className="block text-[11px] font-medium text-[#6e6e73] mb-1">
                  产品分类（Category）
                </label>
                <select
                  value={categoryFilter}
                  onChange={(e) => {
                    const next = e.target.value;
                    setCategoryFilter(next);
                    fetchFilteredProducts({ categoryId: next });
                  }}
                  className="w-full px-3 py-2 rounded-xl bg-[#f5f5f7]"
                >
                  <option value="ALL">全部分类</option>
                  {categories.map((c) => (
                    <option key={c.id} value={String(c.id)}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="min-w-[160px]">
                <label className="block text-[11px] font-medium text-[#6e6e73] mb-1">
                  协议类型（Protocol）
                </label>
                <select
                  value={protocolFilter}
                  onChange={(e) => {
                    const next = e.target.value;
                    setProtocolFilter(next);
                    fetchFilteredProducts({ protocol: next });
                  }}
                  className="w-full px-3 py-2 rounded-xl bg-[#f5f5f7]"
                >
                  <option value="ALL">全部协议</option>
                  {protocols.map((pr) => (
                    <option key={pr.id} value={pr.code}>
                      {pr.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="min-w-[140px]">
                <label className="block text-[11px] font-medium text-[#6e6e73] mb-1">
                  商品状态（Status）
                </label>
                <select
                  value={statusFilter}
                  onChange={(e) => {
                    const next = e.target.value;
                    setStatusFilter(next);
                    fetchFilteredProducts({ status: next });
                  }}
                  className="w-full px-3 py-2 rounded-xl bg-[#f5f5f7]"
                >
                  <option value="ALL">全部状态</option>
                  <option value="ACTIVE">已发布</option>
                  <option value="DRAFT">草稿</option>
                  <option value="ARCHIVED">已下架</option>
                </select>
              </div>

              <div className="flex items-center gap-2">
                <button type="submit" className="apple-pill-primary px-4 py-2 text-xs cursor-pointer">
                  查询
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTitleQuery('');
                    setCategoryFilter('ALL');
                    setProtocolFilter('ALL');
                    setStatusFilter('ALL');
                    fetchFilteredProducts({ categoryId: 'ALL', protocol: 'ALL', status: 'ALL', q: '' });
                  }}
                  className="apple-pill-secondary px-4 py-2 text-xs cursor-pointer"
                >
                  重置
                </button>
                <button type="button" onClick={openCreate} className="apple-pill-primary px-4 py-2 text-xs cursor-pointer">
                  <Plus className="w-3.5 h-3.5" /> 新建商品
                </button>
              </div>
            </form>

            {(creating || editing) && (
              <form onSubmit={saveProduct} className="rounded-3xl bg-white p-6 border border-[#0071e3]/30 space-y-6">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="text-base font-semibold">
                    {editing ? `Edit Product: ${editing.title}` : 'Create Product'}
                  </h2>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setShowPagePreview(true)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#0071e3]/10 text-[#0071e3] hover:bg-[#0071e3]/20 text-xs font-semibold cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" /> 整页预览
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditing(null);
                        setCreating(false);
                      }}
                      className="text-xs text-[#6e6e73] hover:text-[#1d1d1f] px-2 py-1 cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </div>

                {/* Core Fields */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                  <div>
                    <label className="block font-medium text-[#6e6e73] mb-1">Category (categoryId) *</label>
                    <select
                      required
                      value={form.categoryId}
                      onChange={(e) => setForm({ ...form, categoryId: Number(e.target.value) })}
                      className="w-full px-3 py-2 rounded-xl bg-[#f5f5f7]"
                    >
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block font-medium text-[#6e6e73] mb-1">Product Title *</label>
                    <input
                      required
                      value={form.title}
                      onChange={(e) => setForm({ ...form, title: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-[#f5f5f7]"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-[#6e6e73] mb-1">Status</label>
                    <select
                      value={form.status}
                      onChange={(e) =>
                        setForm({ ...form, status: e.target.value as ProductStatus })
                      }
                      className="w-full px-3 py-2 rounded-xl bg-[#f5f5f7]"
                    >
                      <option value="ACTIVE">Active</option>
                      <option value="DRAFT">Draft</option>
                      <option value="ARCHIVED">Archived</option>
                    </select>
                  </div>
                  <div className="md:col-span-2">
                    <label className="block font-medium text-[#6e6e73] mb-1">Summary</label>
                    <input
                      value={form.summary}
                      onChange={(e) => setForm({ ...form, summary: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-[#f5f5f7]"
                    />
                  </div>
                </div>

                {/* Media Section: Up to 9 Images + 1 Video, EACH with its own AI alt_source */}
                <div className="space-y-4">
                  {/* Images (Max 9) */}
                  <div className="p-4 rounded-2xl bg-[#f5f5f7] space-y-3">
                    <div className="flex items-center justify-between gap-3">
                      <div className="text-xs">
                        <div className="font-semibold text-[#1d1d1f] flex items-center gap-1.5">
                          <ImageIcon className="w-3.5 h-3.5 text-[#0071e3]" />
                          Product Images ({form.images.length} / 9) — 每张图可独立填写 AI `alt_source`
                        </div>
                        <div className="text-[#6e6e73]">Upload to Aliyun OSS; each image carries its own hidden AI description (`alt_source`).</div>
                      </div>
                      <label
                        className={`apple-pill-secondary px-3.5 py-2 text-xs ${
                          form.images.length >= 9 ? 'opacity-50 pointer-events-none' : 'cursor-pointer'
                        }`}
                      >
                        <Upload className="w-3.5 h-3.5" />
                        <span>{uploadingImage ? 'Uploading...' : 'Add Images'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          multiple
                          onChange={handleImageFiles}
                          className="hidden"
                        />
                      </label>
                    </div>

                    {form.images.length > 0 && (
                      <div className="space-y-2.5">
                        {form.images.map((img, idx) => (
                          <div
                            key={`${img.url}-${idx}`}
                            className="flex flex-col sm:flex-row items-start sm:items-center gap-3 p-3 rounded-xl bg-white border border-black/8"
                          >
                            <div className="relative w-16 h-16 shrink-0 rounded-lg bg-[#f5f5f7] p-1 border border-black/5">
                              <img
                                src={resolveMediaUrl(img.url)}
                                alt={`Image ${idx + 1}`}
                                className="w-full h-full object-contain rounded"
                              />
                              <span className="absolute -top-1.5 -left-1.5 px-1.5 py-0.5 rounded bg-black text-white text-[9px] font-mono">
                                {idx === 0 ? 'Cover' : `#${idx + 1}`}
                              </span>
                            </div>
                            <div className="flex-1 w-full space-y-1.5 text-xs">
                              <div className="font-mono text-[10px] text-[#6e6e73] truncate">{img.url}</div>
                              <input
                                value={img.altSource}
                                onChange={(e) =>
                                  setForm((prev) => ({
                                    ...prev,
                                    images: prev.images.map((item, i) =>
                                      i === idx ? { ...item, altSource: e.target.value } : item
                                    ),
                                  }))
                                }
                                placeholder="AI alt_source for this image (e.g. Front view of 16A Matter relay showing L/N terminals...)"
                                className="w-full px-3 py-1.5 rounded-lg bg-[#f5f5f7] text-xs outline-none focus:ring-2 focus:ring-[#0071e3]"
                              />
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                setForm((prev) => ({
                                  ...prev,
                                  images: prev.images.filter((_, i) => i !== idx),
                                }))
                              }
                              className="p-1.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 cursor-pointer"
                              title="Remove image"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Video (Max 1) with its own AI alt_source */}
                  <div className="p-4 rounded-2xl bg-[#f5f5f7] space-y-3 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <div className="font-semibold text-[#1d1d1f] flex items-center gap-1.5">
                        <Film className="w-3.5 h-3.5 text-[#0071e3]" />
                        Product Video (Max 1) — 视频独立 AI `alt_source`
                      </div>
                      <label className="apple-pill-secondary px-3 py-1.5 text-[11px] cursor-pointer">
                        <Upload className="w-3 h-3" />
                        <span>{uploadingVideo ? 'Uploading...' : 'Upload MP4 / WebM'}</span>
                        <input
                          type="file"
                          accept="video/mp4,video/webm"
                          onChange={handleVideoFile}
                          className="hidden"
                        />
                      </label>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <input
                        value={form.video?.url || ''}
                        onChange={(e) => {
                          const url = e.target.value;
                          setForm((prev) => ({
                            ...prev,
                            video: url
                              ? {
                                  mediaType: 'VIDEO',
                                  url,
                                  altSource: prev.video?.altSource || '',
                                  sortOrder: 0,
                                }
                              : null,
                          }));
                        }}
                        placeholder="Video OSS URL (MP4 / WebM)"
                        className="px-3 py-2 rounded-xl bg-white font-mono border border-black/8"
                      />
                      <input
                        value={form.video?.altSource || ''}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            video: prev.video
                              ? { ...prev.video, altSource: e.target.value }
                              : { mediaType: 'VIDEO', url: '', altSource: e.target.value, sortOrder: 0 },
                          }))
                        }
                        placeholder="AI alt_source for this video (what this demo video shows...)"
                        className="px-3 py-2 rounded-xl bg-white border border-black/8"
                      />
                    </div>
                  </div>
                </div>

                {/* Multi-Spec & Batch Pricing Tiers */}
                <div className="p-4 rounded-2xl bg-[#f5f5f7] space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="text-xs">
                      <div className="font-semibold text-[#1d1d1f] flex items-center gap-1.5">
                        <Layers className="w-3.5 h-3.5 text-[#0071e3]" />
                        Specifications &amp; Batch Pricing Tiers (多规格 &amp; 阶梯采购价)
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={addVariant}
                      className="apple-pill-secondary px-3 py-1.5 text-xs cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Specification
                    </button>
                  </div>

                  <div className="space-y-4">
                    {form.skus.map((variant, vIdx) => (
                      <div
                        key={vIdx}
                        className="rounded-2xl bg-white p-4 border border-black/8 space-y-3 text-xs"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-[#1d1d1f]">SKU #{vIdx + 1}</span>
                          {form.skus.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeVariant(vIdx)}
                              className="text-red-600 hover:underline text-[11px] cursor-pointer"
                            >
                              Remove Spec
                            </button>
                          )}
                        </div>

                        <div>
                          <label className="block text-[11px] text-[#6e6e73] mb-1">SKU Code *</label>
                          <input
                            required
                            value={variant.skuCode}
                            onChange={(e) => updateVariant(vIdx, { skuCode: e.target.value })}
                            placeholder="e.g. AUR-PLG-PRO-EU"
                            className="w-full px-3 py-1.5 rounded-lg bg-[#f5f5f7] font-mono"
                          />
                        </div>

                        <div className="pt-2 border-t border-black/5 space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] font-semibold text-[#6e6e73]">Batch Price Tiers</span>
                            <button
                              type="button"
                              onClick={() => addPriceTier(vIdx)}
                              className="text-[11px] text-[#0071e3] font-semibold hover:underline cursor-pointer"
                            >
                              + Add Batch Tier
                            </button>
                          </div>
                          <div className="space-y-1.5">
                            {variant.priceTiers.map((tier, tIdx) => (
                              <div key={tIdx} className="grid grid-cols-12 gap-2 items-center">
                                <div className="col-span-3">
                                  <input
                                    type="number"
                                    min={1}
                                    required
                                    value={tier.minQty}
                                    onChange={(e) =>
                                      updatePriceTier(vIdx, tIdx, { minQty: Number(e.target.value) })
                                    }
                                    placeholder="Min Qty"
                                    className="w-full px-2.5 py-1.5 rounded-lg bg-[#f5f5f7]"
                                  />
                                </div>
                                <div className="col-span-3">
                                  <input
                                    type="number"
                                    min={1}
                                    value={tier.maxQty ?? ''}
                                    onChange={(e) =>
                                      updatePriceTier(vIdx, tIdx, {
                                        maxQty: e.target.value ? Number(e.target.value) : null,
                                      })
                                    }
                                    placeholder="Max Qty (blank = +)"
                                    className="w-full px-2.5 py-1.5 rounded-lg bg-[#f5f5f7]"
                                  />
                                </div>
                                <div className="col-span-3">
                                  <input
                                    type="number"
                                    step="0.01"
                                    min={0.01}
                                    required
                                    value={tier.unitPrice}
                                    onChange={(e) =>
                                      updatePriceTier(vIdx, tIdx, { unitPrice: Number(e.target.value) })
                                    }
                                    placeholder="Unit Price"
                                    className="w-full px-2.5 py-1.5 rounded-lg bg-[#f5f5f7]"
                                  />
                                </div>
                                <div className="col-span-2">
                                  <select
                                    value={tier.currency || 'USD'}
                                    onChange={(e) =>
                                      updatePriceTier(vIdx, tIdx, { currency: e.target.value as Currency })
                                    }
                                    className="w-full px-2 py-1.5 rounded-lg bg-[#f5f5f7]"
                                  >
                                    <option value="USD">USD</option>
                                    <option value="EUR">EUR</option>
                                    <option value="GBP">GBP</option>
                                  </select>
                                </div>
                                <div className="col-span-1 text-right">
                                  {variant.priceTiers.length > 1 && (
                                    <button
                                      type="button"
                                      onClick={() => removePriceTier(vIdx, tIdx)}
                                      className="p-1 text-red-500 hover:bg-red-50 rounded cursor-pointer"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Protocols & Certifications by ID */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="block font-medium text-[#6e6e73] mb-2">Supported Protocols (协议类型)</label>
                    <div className="flex flex-wrap gap-1.5">
                      {protocols.map((pr) => {
                        const active = form.protocolIds.includes(pr.id);
                        return (
                          <button
                            key={pr.id}
                            type="button"
                            onClick={() => toggleId('protocolIds', pr.id)}
                            className={`px-3 py-1 rounded-full border cursor-pointer ${
                              active ? 'bg-[#0071e3] text-white border-[#0071e3]' : 'bg-[#f5f5f7] text-[#1d1d1f] border-transparent'
                            }`}
                          >
                            {pr.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <div>
                    <label className="block font-medium text-[#6e6e73] mb-2">Certifications (合规证书)</label>
                    <div className="flex flex-wrap gap-1.5">
                      {certifications.map((c) => {
                        const active = form.certificationIds.includes(c.id);
                        return (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => toggleId('certificationIds', c.id)}
                            title={c.fullName}
                            className={`px-3 py-1 rounded-full border cursor-pointer ${
                              active ? 'bg-[#1d1d1f] text-white border-[#1d1d1f]' : 'bg-[#f5f5f7] text-[#1d1d1f] border-transparent'
                            }`}
                          >
                            {c.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Markdown Editor + Live Preview */}
                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-[#1d1d1f]">
                    Product Description — Markdown Rich Text (商品 MD 富文本详情)
                  </label>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <textarea
                      rows={9}
                      value={form.richContentMd}
                      onChange={(e) => setForm({ ...form, richContentMd: e.target.value })}
                      className="w-full p-3.5 rounded-2xl bg-[#f5f5f7] font-mono text-xs leading-relaxed outline-none focus:ring-2 focus:ring-[#0071e3]"
                    />
                    <div className="p-4 rounded-2xl border border-black/8 bg-white max-h-60 overflow-y-auto">
                      <div className="text-[10px] font-semibold uppercase tracking-wider text-[#86868b] mb-2">
                        Live Storefront Preview
                      </div>
                      <MarkdownRenderer content={form.richContentMd} />
                    </div>
                  </div>
                </div>

                {/* SEO & Product-Level GEO alt_source */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="block font-medium text-[#6e6e73] mb-1">SEO Meta Title</label>
                    <input
                      value={form.seoTitle}
                      onChange={(e) => setForm({ ...form, seoTitle: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-[#f5f5f7]"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-[#6e6e73] mb-1">SEO Meta Description</label>
                    <input
                      value={form.seoDescription}
                      onChange={(e) => setForm({ ...form, seoDescription: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-[#f5f5f7]"
                    />
                  </div>
                </div>
                <div className="text-xs">
                  <label className="block font-semibold text-[#0071e3] mb-1">
                    Product-Level GEO AI Hidden Tag (`alt_source` — 仅对 AI/爬虫可见)
                  </label>
                  <textarea
                    rows={3}
                    value={form.altSource}
                    onChange={(e) => setForm({ ...form, altSource: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#f5f5f7] font-mono text-[11px]"
                  />
                </div>

                {saveMessage && <div className="text-xs text-red-600">{saveMessage}</div>}

                <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-black/5">
                  <button
                    type="button"
                    onClick={() => setShowPagePreview(true)}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#1d1d1f] text-white hover:bg-[#3a3a3c] text-xs font-medium cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" /> 整页预览 (Full Page Preview)
                  </button>
                  <button
                    type="button"
                    onClick={() => saveProductWithStatus('DRAFT')}
                    className="apple-pill-secondary px-5 py-2.5 text-xs cursor-pointer"
                  >
                    保存为草稿 (Draft)
                  </button>
                  <button
                    type="submit"
                    className="apple-pill-primary px-6 py-2.5 text-xs cursor-pointer"
                  >
                    发布商品 (Publish)
                  </button>
                  {editing && (
                    <button
                      type="button"
                      onClick={() => saveProductWithStatus('ARCHIVED')}
                      className="px-4 py-2.5 rounded-full bg-red-50 text-red-600 hover:bg-red-100 text-xs font-medium cursor-pointer"
                    >
                      归档下架 (Archive)
                    </button>
                  )}
                </div>
              </form>
            )}

            <div className="overflow-x-auto rounded-3xl bg-white border border-black/5">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-[#f5f5f7] text-[#1d1d1f] border-b border-black/5">
                    <th className="py-3.5 px-4">Product Title</th>
                    <th className="py-3.5 px-4">Category</th>
                    <th className="py-3.5 px-4">Media</th>
                    <th className="py-3.5 px-4">Specs &amp; Batch Price</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/5">
                  {filteredProducts.map((p) => {
                    const lowest = getLowestPriceTier(p);
                    return (
                      <tr key={p.id} className="hover:bg-[#f5f5f7]/50">
                        <td className="py-3.5 px-4">
                          <div className="font-semibold text-[#1d1d1f]">{p.title}</div>
                          <div className="font-mono text-[11px] text-[#6e6e73]">
                            {(p.skus || []).map((v) => v.skuCode).join(' · ')}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-[#1d1d1f]">{p.categoryName}</td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-1.5">
                            <span className="px-2 py-0.5 rounded-full bg-[#f5f5f7] text-[#1d1d1f]">
                              {p.images?.length || 0}/9 imgs
                            </span>
                            {p.video && (
                              <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 font-medium">
                                Video
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-semibold text-[#1d1d1f]">{p.skus?.length || 0} SKUs</div>
                          <div className="text-[#6e6e73]">
                            {lowest
                              ? `From ${formatMoney(lowest.unitPrice, lowest.currency)} (${lowest.minQty}+ pcs)`
                              : '—'}
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                              p.status === 'ACTIVE'
                                ? 'bg-emerald-50 text-emerald-700'
                                : p.status === 'DRAFT'
                                  ? 'bg-amber-50 text-amber-700'
                                  : 'bg-gray-100 text-gray-600'
                            }`}
                          >
                            {p.status === 'ACTIVE' ? '已发布' : p.status === 'DRAFT' ? '草稿' : '已归档'}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap space-x-1.5">
                          <button
                            type="button"
                            onClick={() => setViewingProduct(p)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#0071e3]/10 text-[#0071e3] hover:bg-[#0071e3]/20 cursor-pointer"
                          >
                            <Eye className="w-3 h-3" /> 详情
                          </button>
                          <button
                            type="button"
                            onClick={() => openEdit(p)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#f5f5f7] hover:bg-black/10 cursor-pointer"
                          >
                            <Edit3 className="w-3 h-3" /> 编辑
                          </button>
                          {p.status === 'ACTIVE' ? (
                            <button
                              type="button"
                              onClick={() => changeProductStatus(p, 'ARCHIVED')}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 text-amber-700 hover:bg-amber-100 cursor-pointer"
                            >
                              下架
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => changeProductStatus(p, 'ACTIVE')}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 cursor-pointer"
                            >
                              上架
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => requestDeleteProduct(p)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 cursor-pointer"
                            title="删除商品"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'faqs' && (
          <AdminFaqPanel products={products} onChanged={() => loadAll()} />
        )}

        {tab === 'categories' && (
          <AdminCategoriesPanel categories={categories} onChanged={() => loadAll()} />
        )}

        {tab === 'protocols' && (
          <AdminProtocolsPanel protocols={protocols} onChanged={() => loadAll()} />
        )}

        {tab === 'certifications' && (
          <AdminCertificationsPanel certifications={certifications} onChanged={() => loadAll()} />
        )}

        {tab === 'email' && <AdminEmailPanel />}
        </main>
      </div>

      {showPagePreview && (
        <AdminProductPreviewModal
          product={previewProduct}
          onClose={() => setShowPagePreview(false)}
        />
      )}

      {viewingProduct && (
        <AdminProductPreviewModal
          product={viewingProduct}
          onClose={() => setViewingProduct(null)}
        />
      )}

      <ConfirmModal
        open={Boolean(confirmState)}
        title={confirmState?.title || ''}
        description={confirmState?.description || ''}
        confirmLabel={confirmState?.confirmLabel}
        tone={confirmState?.tone}
        loading={confirmLoading}
        onCancel={() => setConfirmState(null)}
        onConfirm={async () => {
          if (!confirmState) return;
          setConfirmLoading(true);
          try {
            await confirmState.action();
            setConfirmState(null);
          } finally {
            setConfirmLoading(false);
          }
        }}
      />
    </div>
  );
}
