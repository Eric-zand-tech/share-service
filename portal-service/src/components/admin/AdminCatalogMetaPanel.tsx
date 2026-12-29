'use client';

import { useState } from 'react';
import { FolderTree, Plus, Radio, ShieldCheck, Trash2 } from 'lucide-react';
import { API_BASE } from '@/lib/api';
import { ConfirmModal } from './ConfirmModal';

export interface CategoryRecord {
  id: number;
  name: string;
  description: string;
  sortOrder: number;
  active: boolean;
}

export interface ProtocolRecord {
  id: number;
  code: string;
  name: string;
  description: string;
}

export interface CertificationRecord {
  id: number;
  name: string;
  fullName: string;
  certificateNo?: string | null;
}

export function AdminCategoriesPanel({
  categories,
  onChanged,
}: {
  categories: CategoryRecord[];
  onChanged: () => void;
}) {
  const [name, setName] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [msg, setMsg] = useState('');
  const [pendingDelete, setPendingDelete] = useState<CategoryRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg('');
    const res = await fetch(`${API_BASE}/api/admin/categories`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, description: subtitle }),
    });
    const d = await res.json();
    if (!res.ok) {
      setMsg(d.error || 'Failed');
      return;
    }
    setName('');
    setSubtitle('');
    onChanged();
  };

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      await fetch(`${API_BASE}/api/admin/categories/${pendingDelete.id}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      setPendingDelete(null);
      onChanged();
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={add} className="rounded-3xl bg-white p-6 border border-black/5 space-y-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-[#1d1d1f]">
          <FolderTree className="w-4 h-4 text-[#0071e3]" />
          新增商品分类 (Add Product Category)
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <input
            required
            placeholder="分类名称 (e.g. Smart Sensors)"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl bg-[#f5f5f7]"
          />
          <input
            placeholder="分类简介 (Optional)"
            value={subtitle}
            onChange={(e) => setSubtitle(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl bg-[#f5f5f7]"
          />
        </div>
        {msg && <p className="text-xs text-red-600">{msg}</p>}
        <button type="submit" className="apple-pill-primary px-5 py-2 text-xs cursor-pointer">
          <Plus className="w-3.5 h-3.5" /> 新增分类
        </button>
      </form>

      <div className="rounded-3xl bg-white border border-black/5 overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-[#f5f5f7] text-[#1d1d1f]">
              <th className="py-3 px-4">ID</th>
              <th className="py-3 px-4">Category Name</th>
              <th className="py-3 px-4">Description</th>
              <th className="py-3 px-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-black/5">
            {categories.map((c) => (
              <tr key={c.id}>
                <td className="py-3 px-4 font-mono font-semibold">#{c.id}</td>
                <td className="py-3 px-4 font-semibold text-[#1d1d1f]">{c.name}</td>
                <td className="py-3 px-4 text-[#6e6e73]">{c.description}</td>
                <td className="py-3 px-4 text-right">
                  <button
                    type="button"
                    onClick={() => setPendingDelete(c)}
                    className="p-1.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ConfirmModal
        open={Boolean(pendingDelete)}
        title="确认删除分类"
        description={`确定要永久删除商品分类「${pendingDelete?.name || ''}」吗？此操作不可撤销。`}
        loading={deleting}
        onCancel={() => setPendingDelete(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}

export function AdminProtocolsPanel({
  protocols,
  onChanged,
}: {
  protocols: ProtocolRecord[];
  onChanged: () => void;
}) {
  const [pCode, setPCode] = useState('');
  const [pName, setPName] = useState('');
  const [pDesc, setPDesc] = useState('');
  const [msg, setMsg] = useState('');
  const [pendingDelete, setPendingDelete] = useState<ProtocolRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  const addProtocol = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg('');
    const res = await fetch(`${API_BASE}/api/admin/protocols`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: pCode, name: pName, description: pDesc }),
    });
    if (!res.ok) {
      const d = await res.json().catch(() => ({}));
      setMsg(d.error || 'Failed');
      return;
    }
    setPCode('');
    setPName('');
    setPDesc('');
    onChanged();
  };

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      await fetch(`${API_BASE}/api/admin/protocols/${pendingDelete.id}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      setPendingDelete(null);
      onChanged();
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={addProtocol} className="rounded-3xl bg-white p-6 border border-black/5 space-y-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-[#1d1d1f]">
          <Radio className="w-4 h-4 text-[#0071e3]" />
          新增通信协议 (Add Protocol)
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <input
            required
            placeholder="协议编码 (e.g. zwave, matter)"
            value={pCode}
            onChange={(e) => setPCode(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl bg-[#f5f5f7] font-mono"
          />
          <input
            required
            placeholder="协议名称 (e.g. Z-Wave 800 LR)"
            value={pName}
            onChange={(e) => setPName(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl bg-[#f5f5f7]"
          />
          <input
            placeholder="技术说明 (Optional)"
            value={pDesc}
            onChange={(e) => setPDesc(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl bg-[#f5f5f7]"
          />
        </div>
        {msg && <p className="text-xs text-red-600">{msg}</p>}
        <button type="submit" className="apple-pill-primary px-5 py-2 text-xs cursor-pointer">
          <Plus className="w-3.5 h-3.5" /> 新增协议
        </button>
      </form>

      <div className="rounded-3xl bg-white border border-black/5 overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-[#f5f5f7] text-[#1d1d1f]">
              <th className="py-3 px-4">ID</th>
              <th className="py-3 px-4">Code</th>
              <th className="py-3 px-4">Protocol Name</th>
              <th className="py-3 px-4">Description</th>
              <th className="py-3 px-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-black/5">
            {protocols.map((p) => (
              <tr key={p.id}>
                <td className="py-3 px-4 font-mono text-[#6e6e73]">#{p.id}</td>
                <td className="py-3 px-4 font-mono font-semibold text-[#0071e3]">{p.code}</td>
                <td className="py-3 px-4 font-semibold text-[#1d1d1f]">{p.name}</td>
                <td className="py-3 px-4 text-[#6e6e73]">{p.description}</td>
                <td className="py-3 px-4 text-right">
                  <button
                    type="button"
                    onClick={() => setPendingDelete(p)}
                    className="p-1.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ConfirmModal
        open={Boolean(pendingDelete)}
        title="确认删除通信协议"
        description={`确定要永久删除通信协议「${pendingDelete?.name || ''}」吗？此操作不可撤销。`}
        loading={deleting}
        onCancel={() => setPendingDelete(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}

export function AdminCertificationsPanel({
  certifications,
  onChanged,
}: {
  certifications: CertificationRecord[];
  onChanged: () => void;
}) {
  const [cName, setCName] = useState('');
  const [cFullName, setCFullName] = useState('');
  const [cNo, setCNo] = useState('');
  const [msg, setMsg] = useState('');
  const [pendingDelete, setPendingDelete] = useState<CertificationRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  const addCert = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg('');
    const res = await fetch(`${API_BASE}/api/admin/certifications`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: cName,
        fullName: cFullName,
        certificateNo: cNo || null,
      }),
    });
    if (!res.ok) {
      const d = await res.json().catch(() => ({}));
      setMsg(d.error || 'Failed');
      return;
    }
    setCName('');
    setCFullName('');
    setCNo('');
    onChanged();
  };

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      await fetch(`${API_BASE}/api/admin/certifications/${pendingDelete.id}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      setPendingDelete(null);
      onChanged();
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={addCert} className="rounded-3xl bg-white p-6 border border-black/5 space-y-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-[#1d1d1f]">
          <ShieldCheck className="w-4 h-4 text-[#0071e3]" />
          新增合规认证证书 (Add Certification)
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <input
            required
            placeholder="证书简称 (e.g. UKCA, CE, FCC)"
            value={cName}
            onChange={(e) => setCName(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl bg-[#f5f5f7] font-semibold"
          />
          <input
            required
            placeholder="证书全称 (e.g. UK Conformity Assessed)"
            value={cFullName}
            onChange={(e) => setCFullName(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl bg-[#f5f5f7]"
          />
          <input
            placeholder="证书编号 (Optional)"
            value={cNo}
            onChange={(e) => setCNo(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl bg-[#f5f5f7] font-mono"
          />
        </div>
        {msg && <p className="text-xs text-red-600">{msg}</p>}
        <button type="submit" className="apple-pill-primary px-5 py-2 text-xs cursor-pointer">
          <Plus className="w-3.5 h-3.5" /> 新增证书
        </button>
      </form>

      <div className="rounded-3xl bg-white border border-black/5 overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-[#f5f5f7] text-[#1d1d1f]">
              <th className="py-3 px-4">ID</th>
              <th className="py-3 px-4">Name</th>
              <th className="py-3 px-4">Full Name</th>
              <th className="py-3 px-4">Certificate No.</th>
              <th className="py-3 px-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-black/5">
            {certifications.map((c) => (
              <tr key={c.id}>
                <td className="py-3 px-4 font-mono text-[#6e6e73]">#{c.id}</td>
                <td className="py-3 px-4 font-semibold text-[#1d1d1f]">{c.name}</td>
                <td className="py-3 px-4 text-[#6e6e73]">{c.fullName}</td>
                <td className="py-3 px-4 font-mono text-[#6e6e73]">{c.certificateNo || '—'}</td>
                <td className="py-3 px-4 text-right">
                  <button
                    type="button"
                    onClick={() => setPendingDelete(c)}
                    className="p-1.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ConfirmModal
        open={Boolean(pendingDelete)}
        title="确认删除合规证书"
        description={`确定要永久删除合规认证证书「${pendingDelete?.name || ''}」吗？此操作不可撤销。`}
        loading={deleting}
        onCancel={() => setPendingDelete(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
