'use client';

import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Mail, Plus, Send, Star, Trash2 } from 'lucide-react';
import { API_BASE } from '@/lib/api';
import { ConfirmModal } from './ConfirmModal';

interface MailProviderOption {
  provider: string;
  displayName: string;
  defaultHost: string;
  defaultPort: number;
  defaultSsl: boolean;
}

interface MailAccount {
  id: number;
  provider: string;
  accountName: string;
  smtpHost: string;
  smtpPort: number;
  sslEnabled: boolean;
  username: string;
  authPassword: string;
  fromName: string;
  fromEmail: string;
  replyTo: string;
  isDefault: boolean;
  active: boolean;
}

interface MailRecord {
  id: number;
  toEmail: string;
  subject: string;
  kind: string;
  selectedProductIds: string;
  status: string;
  detail: string;
  createdAt: string;
}

export function AdminEmailPanel() {
  const [providers, setProviders] = useState<MailProviderOption[]>([]);
  const [accounts, setAccounts] = useState<MailAccount[]>([]);
  const [records, setRecords] = useState<MailRecord[]>([]);
  const [testTo, setTestTo] = useState('lmdreamfree@163.com');
  const [testMsg, setTestMsg] = useState('');
  const [savedMsg, setSavedMsg] = useState('');
  const [pendingDelete, setPendingDelete] = useState<MailAccount | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [form, setForm] = useState({
    provider: 'NETEASE_163',
    accountName: '163 业务发件箱',
    smtpHost: 'smtp.163.com',
    smtpPort: 465,
    sslEnabled: true,
    username: '',
    authPassword: '',
    fromName: 'AURAON Smart Home',
    fromEmail: '',
    replyTo: '',
    isDefault: true,
  });

  const load = useCallback(async () => {
    const res = await fetch(`${API_BASE}/api/admin/settings/email`, {
      credentials: 'include',
    });
    if (!res.ok) return;
    const data = await res.json();
    setProviders(data.providers || []);
    setAccounts(data.accounts || []);
    setRecords(data.records || []);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleProviderChange = (providerCode: string) => {
    const matched = providers.find((p) => p.provider === providerCode);
    setForm((prev) => ({
      ...prev,
      provider: providerCode,
      accountName: matched ? `${matched.displayName} 发件箱` : prev.accountName,
      smtpHost: matched ? matched.defaultHost : prev.smtpHost,
      smtpPort: matched ? matched.defaultPort : prev.smtpPort,
      sslEnabled: matched ? matched.defaultSsl : prev.sslEnabled,
    }));
  };

  const createAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavedMsg('');
    const res = await fetch(`${API_BASE}/api/admin/settings/email/accounts`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      setSavedMsg('Mail account added and activated.');
      setForm((prev) => ({ ...prev, username: '', authPassword: '', fromEmail: '', replyTo: '' }));
      load();
    } else {
      const err = await res.json().catch(() => ({}));
      setSavedMsg(err.error || 'Failed to save mail account');
    }
  };

  const setDefault = async (id: number) => {
    await fetch(`${API_BASE}/api/admin/settings/email/accounts/${id}/default`, {
      method: 'PATCH',
      credentials: 'include',
    });
    load();
  };

  const confirmRemoveAccount = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      await fetch(`${API_BASE}/api/admin/settings/email/accounts/${pendingDelete.id}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      setPendingDelete(null);
      load();
    } finally {
      setDeleting(false);
    }
  };

  const sendTest = async () => {
    setTestMsg('');
    const res = await fetch(`${API_BASE}/api/admin/settings/email/test`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ toEmail: testTo }),
    });
    const data = await res.json();
    setTestMsg(res.ok ? `Status: ${data.status} (${data.detail})` : data.error || 'Failed');
    load();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Add Multi-Provider Mail Account */}
      <div className="lg:col-span-7 space-y-5">
        <form onSubmit={createAccount} className="rounded-3xl bg-white p-6 border border-black/5 space-y-4">
          <div className="flex items-center gap-2 text-base font-semibold text-[#1d1d1f]">
            <Mail className="w-4 h-4 text-[#0071e3]" />
            Add SMTP Mail Account (支持 163 / 126 / QQ / Gmail / Outlook / Hotmail)
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block text-[#6e6e73] mb-1">Mail Provider (枚举)</label>
              <select
                value={form.provider}
                onChange={(e) => handleProviderChange(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#f5f5f7] font-semibold"
              >
                {(providers.length > 0
                  ? providers
                  : [
                      { provider: 'NETEASE_163', displayName: '163 邮箱', defaultHost: 'smtp.163.com', defaultPort: 465, defaultSsl: true },
                      { provider: 'NETEASE_126', displayName: '126 邮箱', defaultHost: 'smtp.126.com', defaultPort: 465, defaultSsl: true },
                      { provider: 'QQ', displayName: 'QQ 邮箱', defaultHost: 'smtp.qq.com', defaultPort: 465, defaultSsl: true },
                      { provider: 'GMAIL', displayName: 'Gmail', defaultHost: 'smtp.gmail.com', defaultPort: 465, defaultSsl: true },
                      { provider: 'OUTLOOK', displayName: 'Outlook', defaultHost: 'smtp.office365.com', defaultPort: 587, defaultSsl: false },
                      { provider: 'HOTMAIL', displayName: 'Hotmail', defaultHost: 'smtp.office365.com', defaultPort: 587, defaultSsl: false },
                      { provider: 'CUSTOM', displayName: '自定义 SMTP', defaultHost: '', defaultPort: 465, defaultSsl: true },
                    ]
                ).map((p) => (
                  <option key={p.provider} value={p.provider}>
                    {p.displayName} ({p.provider})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[#6e6e73] mb-1">Account Label</label>
              <input
                required
                value={form.accountName}
                onChange={(e) => setForm({ ...form, accountName: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-[#f5f5f7]"
              />
            </div>
            <div>
              <label className="block text-[#6e6e73] mb-1">SMTP Host</label>
              <input
                required
                value={form.smtpHost}
                onChange={(e) => setForm({ ...form, smtpHost: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-[#f5f5f7] font-mono"
              />
            </div>
            <div>
              <label className="block text-[#6e6e73] mb-1">SMTP Port</label>
              <input
                type="number"
                required
                value={form.smtpPort}
                onChange={(e) => setForm({ ...form, smtpPort: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl bg-[#f5f5f7] font-mono"
              />
            </div>
            <div>
              <label className="block text-[#6e6e73] mb-1">SMTP Username</label>
              <input
                required
                value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-[#f5f5f7]"
              />
            </div>
            <div>
              <label className="block text-[#6e6e73] mb-1">SMTP Auth Password / 授权码</label>
              <input
                type="password"
                required
                value={form.authPassword}
                onChange={(e) => setForm({ ...form, authPassword: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-[#f5f5f7] font-mono"
              />
            </div>
            <div>
              <label className="block text-[#6e6e73] mb-1">From Email</label>
              <input
                type="email"
                required
                value={form.fromEmail}
                onChange={(e) => setForm({ ...form, fromEmail: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-[#f5f5f7]"
              />
            </div>
            <div>
              <label className="block text-[#6e6e73] mb-1">Reply-To / Sales Inbox</label>
              <input
                type="email"
                value={form.replyTo}
                onChange={(e) => setForm({ ...form, replyTo: e.target.value })}
                placeholder="Receives customer product inquiries"
                className="w-full px-3 py-2 rounded-xl bg-[#f5f5f7]"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-4 text-xs">
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.sslEnabled}
                onChange={(e) => setForm({ ...form, sslEnabled: e.target.checked })}
              />
              <span>SSL Enabled (unchecked = STARTTLS)</span>
            </label>
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.isDefault}
                onChange={(e) => setForm({ ...form, isDefault: e.target.checked })}
              />
              <span>Set as Default Active Sender</span>
            </label>
          </div>

          {savedMsg && (
            <div className="text-xs text-[#16a34a] flex items-center gap-1">
              <CheckCircle2 className="w-4 h-4" /> {savedMsg}
            </div>
          )}

          <button type="submit" className="apple-pill-primary px-5 py-2.5 text-xs cursor-pointer">
            <Plus className="w-3.5 h-3.5" /> Add Mail Account
          </button>
        </form>

        {/* Configured Accounts List */}
        <div className="rounded-3xl bg-white p-6 border border-black/5 space-y-3">
          <div className="text-sm font-semibold text-[#1d1d1f]">
            Configured Mail Accounts ({accounts.length})
          </div>
          {accounts.length === 0 ? (
            <p className="text-xs text-[#6e6e73]">No mail accounts configured yet.</p>
          ) : (
            <div className="space-y-2">
              {accounts.map((acc) => (
                <div
                  key={acc.id}
                  className="p-3.5 rounded-2xl bg-[#f5f5f7] flex items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <div className="font-semibold text-[#1d1d1f] flex items-center gap-2">
                      <span>{acc.accountName}</span>
                      <span className="px-2 py-0.5 rounded bg-white font-mono text-[10px]">{acc.provider}</span>
                      {acc.isDefault && (
                        <span className="px-2 py-0.5 rounded bg-[#0071e3] text-white text-[10px]">Default</span>
                      )}
                    </div>
                    <div className="text-[11px] text-[#6e6e73] font-mono mt-0.5">
                      {acc.fromEmail} · {acc.smtpHost}:{acc.smtpPort} ({acc.sslEnabled ? 'SSL' : 'STARTTLS'})
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {!acc.isDefault && (
                      <button
                        type="button"
                        onClick={() => setDefault(acc.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white hover:bg-black/5 cursor-pointer"
                      >
                        <Star className="w-3 h-3 text-[#0071e3]" /> Set Default
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setPendingDelete(acc)}
                      className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Test Email & Mail Records (Including Customer Product Inquiries) */}
      <div className="lg:col-span-5 space-y-4">
        <div className="rounded-3xl bg-white p-6 border border-black/5 space-y-3">
          <div className="text-sm font-semibold text-[#1d1d1f]">Send Test Email</div>
          <div className="flex gap-2">
            <input
              type="email"
              value={testTo}
              onChange={(e) => setTestTo(e.target.value)}
              className="flex-1 px-3 py-2 rounded-xl bg-[#f5f5f7] text-xs"
            />
            <button type="button" onClick={sendTest} className="apple-pill-primary px-4 py-2 text-xs cursor-pointer">
              <Send className="w-3.5 h-3.5" /> Send
            </button>
          </div>
          {testMsg && <p className="text-xs text-[#16a34a]">{testMsg}</p>}
        </div>

        <div className="rounded-3xl bg-white p-6 border border-black/5">
          <div className="text-sm font-semibold text-[#1d1d1f] mb-3">
            Mail Records &amp; Customer Inquiries ({records.length})
          </div>
          {records.length === 0 ? (
            <p className="text-xs text-[#6e6e73]">No emails dispatched yet.</p>
          ) : (
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {records.map((r) => (
                <div key={r.id} className="p-3 rounded-2xl bg-[#f5f5f7] text-xs">
                  <div className="flex justify-between gap-2">
                    <span className="font-semibold text-[#1d1d1f] truncate">{r.toEmail}</span>
                    <span className="font-mono text-[10px] uppercase px-2 py-0.5 rounded bg-white shrink-0">
                      {r.kind} · {r.status}
                    </span>
                  </div>
                  <div className="text-[#1d1d1f] mt-0.5">{r.subject}</div>
                  {r.selectedProductIds && (
                    <div className="text-[10px] font-mono text-[#0071e3] mt-0.5">
                      Products: {r.selectedProductIds}
                    </div>
                  )}
                  <div className="text-[11px] text-[#6e6e73] mt-0.5">{r.detail}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <ConfirmModal
        open={Boolean(pendingDelete)}
        title="确认删除发件邮箱"
        description={`确定要永久删除邮箱配置「${pendingDelete?.accountName || ''}（${pendingDelete?.fromEmail || ''}）」吗？此操作不可撤销。`}
        loading={deleting}
        onCancel={() => setPendingDelete(null)}
        onConfirm={confirmRemoveAccount}
      />
    </div>
  );
}
