'use client';

import { useCallback, useEffect, useState } from 'react';
import { Edit3, HelpCircle, Plus, RotateCcw, Search, Trash2, X } from 'lucide-react';
import { API_BASE } from '@/lib/api';
import type { Product, ProductFaq } from '@/lib/types';
import { ConfirmModal } from './ConfirmModal';

interface AdminFaqPanelProps {
  products: Product[];
  onChanged?: () => void;
}

const EMPTY_FORM = {
  productId: 0,
  question: '',
  answer: '',
  sortOrder: 0,
  visibleToVisitor: true,
  active: true,
};

export function AdminFaqPanel({ products, onChanged }: AdminFaqPanelProps) {
  const [faqs, setFaqs] = useState<ProductFaq[]>([]);
  const [loading, setLoading] = useState(false);

  // Filter state
  const [filterProductId, setFilterProductId] = useState<string>('ALL');
  const [filterQuery, setFilterQuery] = useState<string>('');

  // Form state
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Delete confirmation
  const [pendingDelete, setPendingDelete] = useState<ProductFaq | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadFaqs = useCallback(async (productId = filterProductId, q = filterQuery) => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (productId && productId !== 'ALL') qs.set('productId', productId);
      if (q.trim()) qs.set('q', q.trim());
      const res = await fetch(`${API_BASE}/api/admin/faqs${qs.toString() ? `?${qs.toString()}` : ''}`, {
        credentials: 'include',
      });
      if (res.ok) {
        const data = (await res.json()) as ProductFaq[];
        setFaqs(Array.isArray(data) ? data : []);
      }
    } finally {
      setLoading(false);
    }
  }, [filterProductId, filterQuery]);

  useEffect(() => {
    loadFaqs('ALL', '');
  }, [loadFaqs]);

  useEffect(() => {
    if (form.productId === 0 && products.length > 0 && editingId === null) {
      setForm((prev) => ({ ...prev, productId: products[0].id }));
    }
  }, [products, form.productId, editingId]);

  const resetForm = () => {
    setEditingId(null);
    setErrorMsg('');
    setForm({
      ...EMPTY_FORM,
      productId: filterProductId !== 'ALL' ? Number(filterProductId) : (products[0]?.id || 0),
    });
  };

  const startEdit = (faq: ProductFaq) => {
    setEditingId(faq.id);
    setErrorMsg('');
    setForm({
      productId: faq.productId,
      question: faq.question,
      answer: faq.answer,
      sortOrder: faq.sortOrder ?? 0,
      visibleToVisitor: Boolean(faq.visibleToVisitor),
      active: Boolean(faq.active),
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.productId) {
      setErrorMsg('请先选择所属商品。');
      return;
    }

    setSaving(true);
    setErrorMsg('');
    try {
      const url = editingId ? `${API_BASE}/api/admin/faqs/${editingId}` : `${API_BASE}/api/admin/faqs`;
      const res = await fetch(url, {
        method: editingId ? 'PUT' : 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: form.productId,
          question: form.question.trim(),
          answer: form.answer.trim(),
          sortOrder: Number(form.sortOrder) || 0,
          visibleToVisitor: form.visibleToVisitor,
          active: form.active,
        }),
      });
      if (!res.ok) {
        const err = (await res.json().catch(() => ({}))) as { error?: string; message?: string };
        setErrorMsg(err.error || err.message || '保存失败，请检查输入。');
        return;
      }
      resetForm();
      await loadFaqs();
      onChanged?.();
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      await fetch(`${API_BASE}/api/admin/faqs/${pendingDelete.id}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (editingId === pendingDelete.id) {
        resetForm();
      }
      setPendingDelete(null);
      await loadFaqs();
      onChanged?.();
    } finally {
      setDeleting(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    loadFaqs(filterProductId, filterQuery);
  };

  const handleResetFilter = () => {
    setFilterProductId('ALL');
    setFilterQuery('');
    loadFaqs('ALL', '');
  };

  return (
    <div className="space-y-6">
      {/* Create / Edit FAQ Form */}
      <form onSubmit={handleSubmit} className="rounded-3xl bg-white p-6 border border-black/5 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#1d1d1f]">
            <HelpCircle className="w-4 h-4 text-[#0071e3]" />
            {editingId ? `编辑商品 FAQ (#${editingId})` : '新增商品 FAQ (每个商品可创建多条)'}
          </div>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-1 text-xs text-[#6e6e73] hover:text-[#1d1d1f] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" /> 取消编辑
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
          <div className="md:col-span-3 space-y-1">
            <label className="text-[11px] font-medium text-[#6e6e73]">所属商品 *</label>
            <select
              required
              value={form.productId || ''}
              onChange={(e) => setForm({ ...form, productId: Number(e.target.value) })}
              className="apple-input"
            >
              <option value="" disabled>
                请选择商品...
              </option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  #{p.id} · {p.title}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-medium text-[#6e6e73]">排序权重（升序）</label>
            <input
              type="number"
              min={0}
              value={form.sortOrder}
              onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })}
              className="apple-input"
            />
          </div>
        </div>

        <div className="space-y-1 text-xs">
          <label className="text-[11px] font-medium text-[#6e6e73]">常见问题 (Question) *</label>
          <input
            required
            maxLength={300}
            placeholder="例如：Does this smart relay require a neutral wire?"
            value={form.question}
            onChange={(e) => setForm({ ...form, question: e.target.value })}
            className="apple-input"
          />
        </div>

        <div className="space-y-1 text-xs">
          <label className="text-[11px] font-medium text-[#6e6e73]">专业解答 (Answer) *</label>
          <textarea
            required
            rows={3}
            maxLength={4000}
            placeholder="请输入面向客户与 AI 搜索引擎的真实、精准技术解答..."
            value={form.answer}
            onChange={(e) => setForm({ ...form, answer: e.target.value })}
            className="apple-input resize-y"
          />
        </div>

        <div className="flex flex-wrap items-center gap-6 text-xs text-[#1d1d1f]">
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={form.visibleToVisitor}
              onChange={(e) => setForm({ ...form, visibleToVisitor: e.target.checked })}
              className="accent-[#0071e3] w-4 h-4"
            />
            <span>前台详情页折叠展示（不勾选则仅写入 FAQPage JSON-LD 与 /llms-full.txt 供 AI 读取）</span>
          </label>

          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={form.active}
              onChange={(e) => setForm({ ...form, active: e.target.checked })}
              className="accent-[#0071e3] w-4 h-4"
            />
            <span>启用该 FAQ</span>
          </label>
        </div>

        {errorMsg && <p className="text-xs text-red-600">{errorMsg}</p>}

        <div className="flex items-center gap-2.5">
          <button
            type="submit"
            disabled={saving || products.length === 0}
            className="apple-pill-primary px-5 py-2 text-xs cursor-pointer disabled:opacity-50"
          >
            <Plus className="w-3.5 h-3.5" />
            {saving ? '保存中...' : editingId ? '保存修改' : '新增 FAQ'}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="apple-pill-secondary px-4 py-2 text-xs cursor-pointer"
            >
              取消
            </button>
          )}
        </div>
      </form>

      {/* Filter Bar */}
      <form
        onSubmit={handleSearch}
        className="rounded-3xl bg-white p-4 border border-black/5 flex flex-wrap items-center gap-3 text-xs"
      >
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-3.5 h-3.5 text-[#86868b] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="搜索问题或解答关键词..."
            value={filterQuery}
            onChange={(e) => setFilterQuery(e.target.value)}
            className="apple-input !pl-9 !py-2"
          />
        </div>

        <select
          value={filterProductId}
          onChange={(e) => {
            const val = e.target.value;
            setFilterProductId(val);
            loadFaqs(val, filterQuery);
          }}
          className="px-3.5 py-2 rounded-xl bg-[#f5f5f7] text-[#1d1d1f] outline-none focus:ring-2 focus:ring-[#0071e3]"
        >
          <option value="ALL">全部商品</option>
          {products.map((p) => (
            <option key={p.id} value={String(p.id)}>
              #{p.id} · {p.title}
            </option>
          ))}
        </select>

        <button type="submit" className="apple-pill-primary px-4 py-2 text-xs cursor-pointer">
          查询
        </button>
        <button
          type="button"
          onClick={handleResetFilter}
          className="apple-pill-secondary px-3.5 py-2 text-xs cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" /> 重置
        </button>
      </form>

      {/* FAQ Table */}
      <div className="rounded-3xl bg-white border border-black/5 overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-[#f5f5f7] text-[#1d1d1f]">
              <th className="py-3 px-4">所属商品</th>
              <th className="py-3 px-4">问题与解答</th>
              <th className="py-3 px-4">排序</th>
              <th className="py-3 px-4">可见性 / 状态</th>
              <th className="py-3 px-4 text-right">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-black/5">
            {loading ? (
              <tr>
                <td colSpan={5} className="py-10 text-center text-[#6e6e73]">
                  加载中...
                </td>
              </tr>
            ) : faqs.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-10 text-center text-[#6e6e73]">
                  暂无 FAQ 数据，请在上方为商品添加常见问题。
                </td>
              </tr>
            ) : (
              faqs.map((faq) => (
                <tr key={faq.id} className="hover:bg-[#f5f5f7]/40 align-top">
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <div className="font-semibold text-[#1d1d1f]">{faq.productTitle || `Product #${faq.productId}`}</div>
                    <div className="text-[11px] font-mono text-[#6e6e73]">ID #{faq.productId}</div>
                  </td>
                  <td className="py-3.5 px-4 max-w-md">
                    <div className="font-semibold text-[#1d1d1f]">{faq.question}</div>
                    <div className="text-[#6e6e73] mt-1 line-clamp-2 leading-relaxed">{faq.answer}</div>
                  </td>
                  <td className="py-3.5 px-4 font-mono text-[#6e6e73]">{faq.sortOrder}</td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <div className="flex flex-col gap-1 items-start">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                          faq.visibleToVisitor
                            ? 'bg-[#0071e3]/10 text-[#0071e3]'
                            : 'bg-black/6 text-[#6e6e73]'
                        }`}
                      >
                        {faq.visibleToVisitor ? '前台展示 + AI 可读' : '仅 AI 可读'}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                          faq.active
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        {faq.active ? '已启用' : '已停用'}
                      </span>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => startEdit(faq)}
                        className="inline-flex items-center gap-1 text-[#0071e3] hover:underline cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" /> 编辑
                      </button>
                      <button
                        type="button"
                        onClick={() => setPendingDelete(faq)}
                        className="inline-flex items-center gap-1 text-red-600 hover:underline cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> 删除
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <ConfirmModal
        open={Boolean(pendingDelete)}
        title="确认删除该 FAQ？"
        description={
          pendingDelete
            ? `删除后将从商品「${pendingDelete.productTitle || `#${pendingDelete.productId}`}」移除问题「${pendingDelete.question}」，此操作不可撤销。`
            : ''
        }
        confirmLabel="确认删除"
        tone="danger"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}
