"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { useAuth } from "@/features/auth/AuthProvider";
import { adminCreate, adminDelete, adminList, adminUpdate, type CrudConfig } from "@/features/admin/api";
import { getApiError } from "@/lib/api";
import { Check, ChevronDown, LoaderCircle, Pencil, Plus, Search, Trash2, X } from "lucide-react";

type Row = Record<string, unknown> & { id: number };

export default function CrudPage({ config }: { config: CrudConfig }) {
  const t = useTranslations("admin");
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Row | null>(null);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState<Record<string, unknown>>({});
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [query, setQuery] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { items } = await adminList<Row>(config.endpoint);
      setRows(items);
    } catch {
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, [config.endpoint]);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    if (user.role !== "admin") {
      router.replace("/learner");
      return;
    }
    load();
  }, [user, authLoading, router, load]);

  const filteredRows = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return rows;
    return rows.filter((row) => config.columns.some((column) => String(row[column.key] ?? "").toLowerCase().includes(normalized)));
  }, [config.columns, query, rows]);

  function openCreate() {
    setForm({});
    setEditing(null);
    setCreating(true);
    setError(null);
  }

  function openEdit(row: Row) {
    const nextForm: Record<string, unknown> = {};
    for (const field of config.fields) {
      const value = row[field.name];
      nextForm[field.name] = field.type === "checkbox" ? Boolean(value) : value ?? "";
    }
    setForm(nextForm);
    setEditing(row);
    setCreating(false);
    setError(null);
  }

  async function save() {
    setSaving(true);
    setError(null);
    try {
      if (editing) await adminUpdate(`${config.endpoint}/${editing.id}`, form);
      else await adminCreate(config.endpoint, form);
      setCreating(false);
      setEditing(null);
      await load();
    } catch (err) {
      setError(getApiError(err).message);
    } finally {
      setSaving(false);
    }
  }

  async function remove(row: Row) {
    if (!confirm(t("confirmDelete"))) return;
    try {
      await adminDelete(`${config.endpoint}/${row.id}`);
      await load();
    } catch (err) {
      setError(getApiError(err).message);
    }
  }

  const inputCls = "w-full rounded-lg border border-white/10 bg-[#080e19] px-3.5 py-2.5 text-sm text-slate-100 outline-none transition placeholder:text-slate-600 focus:border-cyan-300/50 focus:ring-2 focus:ring-cyan-300/10";
  if (authLoading || loading && !rows.length) return <div className="flex min-h-56 items-center justify-center gap-2 text-sm text-slate-400"><LoaderCircle className="animate-spin text-cyan-300" size={17} />{t("loadingWorkspace")}</div>;
  if (!user || user.role !== "admin") return null;

  const showForm = creating || Boolean(editing);

  return (
    <div className="mx-auto max-w-[1180px]">
      {showForm && (
        <section className="mb-6 overflow-hidden rounded-xl border border-cyan-300/15 bg-[#0d1421] shadow-xl shadow-black/10">
          <div className="flex items-center justify-end border-b border-white/[0.07] px-5 py-3 sm:px-6">
            <button onClick={() => { setCreating(false); setEditing(null); setError(null); }} aria-label={t("closeForm")} className="rounded-lg p-2 text-slate-500 transition hover:bg-white/[0.06] hover:text-white"><X size={16} /></button>
          </div>
          <div className="p-5 sm:p-6">
            <div className="grid gap-x-5 gap-y-4 sm:grid-cols-2">
              {config.fields.map((field) => (
                <label key={field.name} className={`block ${field.type === "textarea" ? "sm:col-span-2" : ""}`}>
                  <span className="mb-1.5 block text-xs font-medium text-slate-400">{field.label}</span>
                  {field.type === "textarea" ? (
                    <textarea rows={4} className={`${inputCls} resize-y`} value={String(form[field.name] ?? "")} onChange={(e) => setForm({ ...form, [field.name]: e.target.value })} />
                  ) : field.type === "select" ? (
                    <span className="relative block"><select className={`${inputCls} appearance-none pr-9`} value={String(form[field.name] ?? "")} onChange={(e) => setForm({ ...form, [field.name]: e.target.value })}><option value="">—</option>{field.options?.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select><ChevronDown size={14} className="pointer-events-none absolute right-3 top-3 text-slate-500" /></span>
                  ) : field.type === "checkbox" ? (
                    <span className="flex min-h-10 items-center gap-2.5 rounded-lg border border-white/[0.08] bg-[#080e19] px-3.5"><input type="checkbox" className="size-4 accent-cyan-300" checked={Boolean(form[field.name])} onChange={(e) => setForm({ ...form, [field.name]: e.target.checked })} /><span className="text-sm text-slate-300">{field.label}</span></span>
                  ) : (
                    <input type={field.type === "number" ? "number" : field.type === "datetime" ? "datetime-local" : field.type === "date" ? "date" : field.type === "url" ? "url" : "text"} className={inputCls} value={String(form[field.name] ?? "")} onChange={(e) => setForm({ ...form, [field.name]: e.target.value })} />
                  )}
                </label>
              ))}
            </div>
            {error && <p role="alert" className="mt-4 rounded-lg border border-red-400/15 bg-red-400/[0.06] px-3 py-2 text-xs text-red-300">{error}</p>}
            <div className="mt-5 flex flex-wrap gap-2 border-t border-white/[0.06] pt-4">
              <button onClick={save} disabled={saving} className="inline-flex h-10 items-center gap-2 rounded-lg bg-cyan-300 px-4 text-xs font-bold text-slate-950 transition hover:bg-cyan-200 disabled:opacity-50">{saving ? <LoaderCircle size={14} className="animate-spin" /> : <Check size={14} />}{t("save")}</button>
              <button onClick={() => { setCreating(false); setEditing(null); }} className="h-10 rounded-lg border border-white/10 px-4 text-xs font-semibold text-slate-300 transition hover:bg-white/[0.05]">{t("cancel")}</button>
            </div>
          </div>
        </section>
      )}

      {error && !showForm && <p role="alert" className="mb-4 rounded-lg border border-red-400/15 bg-red-400/[0.06] px-4 py-3 text-sm text-red-300">{error}</p>}
      <section className="overflow-hidden rounded-xl border border-white/[0.08] bg-[#0d1421]">
        <div className="flex flex-col gap-2 border-b border-white/[0.07] px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <label className="relative block w-full sm:w-64"><Search size={15} className="absolute left-3 top-2.5 text-slate-500" /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t("searchRecords")} aria-label={t("searchRecords")} className="h-9 w-full rounded-lg border border-white/[0.08] bg-[#080e19] pl-9 pr-3 text-xs text-slate-100 outline-none placeholder:text-slate-600 focus:border-cyan-300/40" /></label>
          <button onClick={openCreate} className="inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-cyan-300 px-3.5 text-xs font-bold text-slate-950 transition hover:bg-cyan-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-200">
            <Plus size={14} />{t("create")}
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[620px] text-left text-xs">
            <thead><tr className="border-b border-white/[0.06] bg-white/[0.02] text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-500">{config.columns.map((column) => <th key={column.key} className="px-5 py-3.5">{column.label}</th>)}<th className="px-5 py-3.5 text-right">{t("actions")}</th></tr></thead>
            <tbody className="divide-y divide-white/[0.05]">
              {filteredRows.map((row) => (
                <tr key={row.id} className="transition hover:bg-white/[0.025]">
                  {config.columns.map((column) => {
                    const value = row[column.key];
                    const label = value && typeof value === "object" ? JSON.stringify(value) : String(value ?? "—");
                    return <td key={column.key} title={label} className="max-w-[260px] truncate px-5 py-3.5 text-slate-300">{column.key === "status" ? <span className="inline-flex rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[10px] font-medium text-slate-300">{label}</span> : label}</td>;
                  })}
                  <td className="px-5 py-3.5"><div className="flex justify-end gap-1"><button onClick={() => openEdit(row)} aria-label={`${t("edit")} ${row.id}`} className="rounded-md p-2 text-slate-500 transition hover:bg-cyan-300/10 hover:text-cyan-200"><Pencil size={14} /></button><button onClick={() => remove(row)} aria-label={`${t("delete")} ${row.id}`} className="rounded-md p-2 text-slate-500 transition hover:bg-red-400/10 hover:text-red-300"><Trash2 size={14} /></button></div></td>
                </tr>
              ))}
              {filteredRows.length === 0 && <tr><td colSpan={config.columns.length + 1} className="px-5 py-14 text-center"><div className="mx-auto mb-3 grid size-10 place-items-center rounded-full bg-white/[0.04] text-slate-500"><Search size={16} /></div><p className="text-xs font-medium text-slate-400">{query ? t("noSearchResults") : t("noData")}</p></td></tr>}
            </tbody>
          </table>
        </div>
        {loading && <div className="flex justify-center border-t border-white/[0.06] py-3"><LoaderCircle size={13} className="animate-spin text-cyan-300" /></div>}
      </section>
    </div>
  );
}
