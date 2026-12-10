"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { api, getApiError } from "@/lib/api";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import { BookOpen, ChevronDown, FileArchive, FileText, Link2, LoaderCircle, Plus, Search, Trash2, UploadCloud, X } from "lucide-react";

type Resource = {
  id: number;
  lesson_id: number;
  title: string;
  type: string;
  original_name?: string;
  external_url?: string;
  sort_order?: number;
};

export default function LessonResourcesAdmin() {
  const t = useTranslations("admin");
  const [items, setItems] = useState<Resource[]>([]);
  const [lessonId, setLessonId] = useState("");
  const [title, setTitle] = useState("");
  const [type, setType] = useState("pdf");
  const [file, setFile] = useState<File | null>(null);
  const [externalUrl, setExternalUrl] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [showForm, setShowForm] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    api.get("/api/v1/admin/lesson-resources", { params: { per_page: 100 } })
      .then(({ data }) => setItems(data.data ?? []))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, []);

  useEffect(load, [load]);

  const filteredItems = useMemo(() => {
    const search = query.trim().toLowerCase();
    if (!search) return items;
    return items.filter((item) => `${item.title} ${item.type} ${item.lesson_id} ${item.original_name ?? ""} ${item.external_url ?? ""}`.toLowerCase().includes(search));
  }, [items, query]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true); setError(null);
    const fd = new FormData();
    fd.append("lesson_id", lessonId); fd.append("title", title); fd.append("type", type);
    if (type === "link") fd.append("external_url", externalUrl);
    else if (file) fd.append("file", file);
    try {
      await api.post("/api/v1/admin/lesson-resources", fd, { headers: { "Content-Type": "multipart/form-data" } });
      setTitle(""); setFile(null); setExternalUrl(""); setShowForm(false); load();
    } catch (err) { setError(getApiError(err).message); }
    finally { setSaving(false); }
  }

  async function remove(id: number) {
    if (!confirm(t("confirmDelete"))) return;
    try { await api.delete(`/api/v1/admin/lesson-resources/${id}`); load(); }
    catch (err) { setError(getApiError(err).message); }
  }

  const inputCls = "w-full rounded-lg border border-white/10 bg-[#080e19] px-3.5 py-2.5 text-sm text-slate-100 outline-none transition placeholder:text-slate-600 focus:border-cyan-300/50 focus:ring-2 focus:ring-cyan-300/10";

  return (
    <div className="mx-auto max-w-[1180px]">
      <AdminPageHeader eyebrow={t("learningGroup")} title={<>{t("lessons")} <span className="text-slate-500">/</span> {t("resources")}</>} description={t("resourcesDescription")} />
      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <label className="relative block w-full sm:w-64"><Search size={15} className="absolute left-3 top-2.5 text-slate-500" /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t("searchResources")} aria-label={t("searchResources")} className="h-9 w-full rounded-lg border border-white/[0.08] bg-[#080e19] pl-9 pr-3 text-xs text-slate-100 outline-none placeholder:text-slate-600 focus:border-cyan-300/40" /></label>
        <button onClick={() => setShowForm((value) => !value)} className="inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-cyan-300 px-3.5 text-xs font-bold text-slate-950 transition hover:bg-cyan-200">{showForm ? <X size={14} /> : <Plus size={14} />}{showForm ? t("cancel") : t("addResource")}</button>
      </div>

      {showForm && <form onSubmit={submit} className="mb-8 max-w-4xl overflow-hidden rounded-xl border border-white/[0.08] bg-[#0d1421]">
        <div className="grid gap-x-5 gap-y-4 p-5 sm:grid-cols-2 sm:p-6">
          <label className="block"><span className="mb-1.5 block text-xs font-medium text-slate-400">{t("lessonId")}</span><input inputMode="numeric" value={lessonId} onChange={(e) => setLessonId(e.target.value)} className={inputCls} required /></label>
          <label className="block"><span className="mb-1.5 block text-xs font-medium text-slate-400">{t("resourceTitle")}</span><input value={title} onChange={(e) => setTitle(e.target.value)} className={inputCls} required /></label>
          <label className="block"><span className="mb-1.5 block text-xs font-medium text-slate-400">{t("resourceType")}</span><span className="relative block"><select value={type} onChange={(e) => setType(e.target.value)} className={`${inputCls} appearance-none pr-9`}><option value="pdf">PDF</option><option value="zip">ZIP</option><option value="attachment">{t("attachment")}</option><option value="link">{t("externalLink")}</option></select><ChevronDown size={14} className="pointer-events-none absolute right-3 top-3 text-slate-500" /></span></label>
          {type === "link" ? <label className="block"><span className="mb-1.5 block text-xs font-medium text-slate-400">{t("url")}</span><input type="url" value={externalUrl} onChange={(e) => setExternalUrl(e.target.value)} className={inputCls} placeholder="https://" required /></label> : <label className="block"><span className="mb-1.5 block text-xs font-medium text-slate-400">{t("resourceFile")}</span><span className="flex h-[42px] cursor-pointer items-center gap-2 overflow-hidden rounded-lg border border-white/10 bg-[#080e19] px-3 text-xs text-slate-400 transition hover:border-cyan-300/35"><UploadCloud size={14} className="shrink-0 text-cyan-300" /><span className="truncate">{file?.name ?? t("chooseFile")}</span><input type="file" onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="sr-only" required /></span></label>}
          {error && <p role="alert" className="rounded-lg border border-red-400/15 bg-red-400/[0.06] px-3 py-2 text-xs text-red-300 sm:col-span-2">{error}</p>}
          <div className="border-t border-white/[0.06] pt-4 sm:col-span-2"><button type="submit" disabled={saving} className="inline-flex h-10 items-center gap-2 rounded-lg bg-cyan-300 px-4 text-xs font-bold text-slate-950 transition hover:bg-cyan-200 disabled:opacity-50">{saving ? <LoaderCircle size={14} className="animate-spin" /> : <Plus size={14} />}{t("addResource")}</button></div>
        </div>
      </form>
      }

      <section className="overflow-hidden rounded-xl border border-white/[0.08] bg-[#0d1421]">
        <div className="divide-y divide-white/[0.05]">
          {filteredItems.map((resource) => <div key={resource.id} className="flex flex-col justify-between gap-3 px-5 py-4 transition hover:bg-white/[0.02] sm:flex-row sm:items-center"><div className="flex min-w-0 items-center gap-3"><span className="grid size-9 shrink-0 place-items-center rounded-lg border border-white/[0.08] bg-white/[0.025] text-slate-400">{resource.type === "link" ? <Link2 size={15} /> : resource.type === "zip" ? <FileArchive size={15} /> : <FileText size={15} />}</span><div className="min-w-0"><h3 className="truncate text-xs font-semibold text-slate-200">{resource.title}</h3><p className="mt-1 truncate text-[10px] text-slate-500">{resource.external_url ?? resource.original_name ?? t("noFileAttached")}</p></div></div><div className="flex items-center justify-between gap-4 sm:justify-end"><span className="shrink-0 rounded-md border border-white/[0.08] px-2 py-1 text-[9px] font-semibold uppercase tracking-wider text-slate-500">{resource.type}</span><span className="text-[10px] text-slate-500">{t("lessonIdShort", { id: resource.lesson_id })}</span><button onClick={() => remove(resource.id)} aria-label={`${t("delete")} ${resource.title}`} className="rounded-md p-2 text-slate-500 transition hover:bg-red-300/10 hover:text-red-200"><Trash2 size={14} /></button></div></div>)}
          {!loading && filteredItems.length === 0 && <div className="py-12 text-center"><BookOpen className="mx-auto mb-3 text-slate-600" size={22} /><p className="text-xs text-slate-500">{query ? t("noSearchResults") : t("noData")}</p></div>}
          {loading && <div className="flex items-center justify-center gap-2 py-10 text-xs text-slate-500"><LoaderCircle size={14} className="animate-spin text-cyan-300" />{t("loadingWorkspace")}</div>}
        </div>
      </section>
    </div>
  );
}
