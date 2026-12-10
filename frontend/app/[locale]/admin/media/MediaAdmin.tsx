"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { api, getApiError } from "@/lib/api";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import { ImagePlus, LoaderCircle, Plus, Search, Trash2, UploadCloud, X } from "lucide-react";

type Media = {
  id: number;
  url?: string;
  filename: string;
  mime_type?: string;
  size?: number;
  collection?: string | null;
};

export default function MediaAdmin() {
  const t = useTranslations("admin");
  const [items, setItems] = useState<Media[]>([]);
  const [file, setFile] = useState<File | null>(null);
  const [collection, setCollection] = useState("");
  const [altEn, setAltEn] = useState("");
  const [altMm, setAltMm] = useState("");
  const [query, setQuery] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const load = useCallback(() => {
    api.get("/api/v1/admin/media", { params: { per_page: 60 } })
      .then(({ data }) => setItems(data.data ?? []))
      .catch(() => setItems([]));
  }, []);

  useEffect(load, [load]);

  const filteredItems = useMemo(() => {
    const search = query.trim().toLowerCase();
    if (!search) return items;
    return items.filter((item) => `${item.filename} ${item.collection ?? ""} ${item.mime_type ?? ""}`.toLowerCase().includes(search));
  }, [items, query]);

  async function upload(e: React.FormEvent) {
    e.preventDefault();
    if (!file) return;
    setUploading(true);
    setError(null);
    const fd = new FormData();
    fd.append("file", file);
    if (collection) fd.append("collection", collection);
    if (altEn) fd.append("alt_en", altEn);
    if (altMm) fd.append("alt_mm", altMm);
    try {
      await api.post("/api/v1/admin/media", fd, { headers: { "Content-Type": "multipart/form-data" } });
      setFile(null);
      setCollection("");
      setAltEn("");
      setAltMm("");
      setShowForm(false);
      load();
    } catch (err) {
      setError(getApiError(err).message);
    } finally {
      setUploading(false);
    }
  }

  async function remove(id: number) {
    if (!confirm(t("confirmDelete"))) return;
    try {
      await api.delete(`/api/v1/admin/media/${id}`);
      load();
    } catch (err) {
      setError(getApiError(err).message);
    }
  }

  const inputCls = "w-full rounded-lg border border-white/10 bg-[#080e19] px-3.5 py-2.5 text-sm text-slate-100 outline-none transition placeholder:text-slate-600 focus:border-cyan-300/50 focus:ring-2 focus:ring-cyan-300/10";

  return (
    <div className="mx-auto max-w-[1180px]">
      <AdminPageHeader eyebrow={t("contentGroup")} title={t("media")} description={t("mediaDescription")} />

      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <label className="relative block w-full sm:w-64"><Search size={15} className="absolute left-3 top-2.5 text-slate-500" /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t("searchMedia")} aria-label={t("searchMedia")} className="h-9 w-full rounded-lg border border-white/[0.08] bg-[#080e19] pl-9 pr-3 text-xs text-slate-100 outline-none placeholder:text-slate-600 focus:border-cyan-300/40" /></label>
        <button onClick={() => setShowForm((value) => !value)} className="inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-cyan-300 px-3.5 text-xs font-bold text-slate-950 transition hover:bg-cyan-200">{showForm ? <X size={14} /> : <Plus size={14} />}{showForm ? t("cancel") : t("upload")}</button>
      </div>

      {showForm && <form onSubmit={upload} className="mb-8 max-w-4xl overflow-hidden rounded-xl border border-white/[0.08] bg-[#0d1421]">
        <div className="grid gap-x-5 gap-y-4 p-5 sm:grid-cols-2 sm:p-6">
        <label className="block sm:col-span-2">
          <span className="mb-1.5 block text-xs font-medium text-slate-400">{t("imageFile")}</span>
          <span className="flex min-h-24 cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-white/15 bg-[#080e19] px-4 py-5 text-center transition hover:border-cyan-300/35 hover:bg-cyan-300/[0.025]">
            {file ? <ImagePlus size={20} className="text-cyan-300" /> : <UploadCloud size={20} className="text-slate-500" />}
            <span className="text-xs font-medium text-slate-300">{file?.name ?? t("chooseImage")}</span><span className="text-[10px] text-slate-600">{t("imageLimit")}</span>
            <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="sr-only" required />
          </span>
        </label>
        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-slate-400">{t("collection")}</span>
          <input value={collection} onChange={(e) => setCollection(e.target.value)} className={inputCls} placeholder={t("collectionPlaceholder")} />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-slate-400">{t("altTextEn")}</span>
          <input value={altEn} onChange={(e) => setAltEn(e.target.value)} className={inputCls} />
        </label>
        <label className="block sm:col-span-2">
          <span className="mb-1.5 block text-xs font-medium text-slate-400">{t("altTextMm")}</span>
          <input value={altMm} onChange={(e) => setAltMm(e.target.value)} className={inputCls} />
        </label>
        {error && <p role="alert" className="rounded-lg border border-red-400/15 bg-red-400/[0.06] px-3 py-2 text-xs text-red-300 sm:col-span-2">{error}</p>}
        <div className="border-t border-white/[0.06] pt-4 sm:col-span-2">
        <button type="submit" disabled={uploading || !file} className="inline-flex h-10 items-center gap-2 rounded-lg bg-cyan-300 px-4 text-xs font-bold text-slate-950 transition hover:bg-cyan-200 disabled:opacity-50">
          {uploading ? <LoaderCircle size={14} className="animate-spin" /> : <UploadCloud size={14} />}{t("upload")}
        </button>
        </div>
        </div>
      </form>
      }

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
        {filteredItems.map((m) => (
          <div key={m.id} className="group relative overflow-hidden rounded-xl border border-white/[0.08] bg-[#0d1421] transition hover:border-cyan-300/20">
            {m.url && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={m.url} alt={m.filename} className="aspect-[4/3] w-full bg-[#080e19] object-cover transition duration-300 group-hover:scale-[1.02]" />
            )}
            {!m.url && <div className="grid aspect-[4/3] place-items-center bg-[#080e19] text-slate-600"><ImagePlus size={24} /></div>}
            <div className="p-3">
              <p className="truncate text-xs font-medium text-slate-200" title={m.filename}>{m.filename}</p>
              <div className="mt-2 flex items-center justify-between gap-2"><span className="truncate text-[10px] text-slate-500">{m.collection || t("uncategorized")}</span><span className="shrink-0 text-[10px] tabular-nums text-slate-600">{m.size ? `${(m.size / 1024).toFixed(0)} KB` : ""}</span></div>
            </div>
            <button
              onClick={() => remove(m.id)}
              aria-label={`${t("delete")} ${m.filename}`}
              className="absolute right-2 top-2 rounded-lg border border-white/10 bg-[#080e19]/90 p-2 text-slate-300 opacity-100 transition hover:border-red-300/20 hover:bg-red-400/10 hover:text-red-200 sm:opacity-0 sm:group-hover:opacity-100"
            >
              <Trash2 size={14} />
            </button>
          </div>
        ))}
        {filteredItems.length === 0 && <div className="col-span-full rounded-xl border border-dashed border-white/[0.1] py-12 text-center"><ImagePlus className="mx-auto mb-3 text-slate-600" size={22} /><p className="text-xs text-slate-500">{query ? t("noSearchResults") : t("noData")}</p></div>}
      </div>
    </div>
  );
}
