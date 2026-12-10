"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { adminGet, adminUpdate } from "@/features/admin/api";
import { useAuth } from "@/features/auth/AuthProvider";
import { api, getApiError } from "@/lib/api";
import { Check, ImagePlus, LoaderCircle, Save, UploadCloud, UserRound } from "lucide-react";

type Profile = Record<string, unknown> & { id?: number; name?: string; avatar_url?: string | null; avatar_path?: string | null };

export default function ProfileForm() {
  const t = useTranslations("admin");
  const { refresh } = useAuth();
  const inputRef = useRef<HTMLInputElement>(null);
  const [profile, setProfile] = useState<Profile>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const fields = [
    { name: "name", label: t("displayName"), group: "identity" },
    { name: "headline_en", label: "Headline (EN)", group: "identity" },
    { name: "headline_mm", label: "Headline (MM)", group: "identity" },
    { name: "bio_en", label: "Bio (EN)", group: "about", textarea: true },
    { name: "bio_mm", label: "Bio (MM)", group: "about", textarea: true },
    { name: "phone", label: "Phone", group: "contact" },
    { name: "location_en", label: "Location (EN)", group: "contact" },
    { name: "location_mm", label: "Location (MM)", group: "contact" },
    { name: "website_url", label: "Website URL", group: "contact", url: true },
  ];

  useEffect(() => {
    adminGet<Profile>("/profile")
      .then(setProfile)
      .catch((err) => setError(getApiError(err).message))
      .finally(() => setLoading(false));
  }, []);

  async function uploadAvatar(file?: File) {
    if (!file) return;
    if (!file.type.startsWith("image/")) { setError("Choose an image file."); return; }
    setUploading(true);
    setError(null);
    const form = new FormData();
    form.append("file", file);
    form.append("collection", "profile-avatar");
    form.append("alt_en", profile.name || "Profile photo");
    form.append("alt_mm", profile.name || "Profile photo");
    try {
      const { data } = await api.post<{ data: { path: string; url?: string } }>("/api/v1/admin/media", form, { headers: { "Content-Type": "multipart/form-data" } });
      setProfile((current) => ({ ...current, avatar_path: data.data.path, avatar_url: data.data.url ?? null }));
      setSaved(false);
    } catch (err) {
      setError(getApiError(err).message);
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  async function save() {
    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      const payload = Object.fromEntries(Object.entries(profile).filter(([key]) => key !== "avatar_url"));
      const updated = await adminUpdate<Profile>("/profile", payload);
      setProfile((current) => ({ ...current, ...updated }));
      await refresh();
      window.dispatchEvent(new CustomEvent("portfolio-profile-updated", { detail: updated }));
      setSaved(true);
    } catch (err) {
      setError(getApiError(err).message);
    } finally {
      setSaving(false);
    }
  }

  const inputCls = "w-full rounded-xl border border-white/[0.09] bg-[#090f1a] px-3.5 py-3 text-sm text-slate-100 outline-none transition placeholder:text-slate-600 focus:border-cyan-300/40 focus:ring-2 focus:ring-cyan-300/[0.08]";

  if (loading) return <div className="flex min-h-56 items-center justify-center gap-2 text-sm text-slate-400"><LoaderCircle size={17} className="animate-spin text-cyan-300" />{t("loadingWorkspace")}</div>;

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <section className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0d1421]">
        <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(ellipse_at_4%_0%,rgba(34,211,238,0.09),transparent_42%)]" />
        <div className="relative flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:p-7">
          <button type="button" onClick={() => inputRef.current?.click()} disabled={uploading} aria-label="Upload profile photo" className="group relative size-24 shrink-0 overflow-hidden rounded-2xl border border-white/10 bg-[#080e19] text-slate-500 shadow-xl shadow-black/20 transition hover:border-cyan-300/35 focus-visible:outline-2 focus-visible:outline-cyan-300">
            {profile.avatar_url ? <img src={profile.avatar_url} alt={profile.name ? `${profile.name} profile` : "Profile photo"} className="size-full object-cover" /> : <span className="grid size-full place-items-center"><UserRound size={32} strokeWidth={1.2} /></span>}
            <span className="absolute inset-0 grid place-items-center bg-slate-950/65 text-white opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100">{uploading ? <LoaderCircle size={19} className="animate-spin" /> : <ImagePlus size={20} />}</span>
          </button>
          <input ref={inputRef} type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="sr-only" onChange={(event) => uploadAvatar(event.target.files?.[0])} />
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-cyan-300">Profile photo</p>
            <h2 className="mt-1 truncate text-lg font-semibold tracking-tight text-white">{String(profile.name || "Your name")}</h2>
            <p className="mt-1 text-xs leading-5 text-slate-500">This photo appears beside your name in the site navigation and on your public profile.</p>
          </div>
          <button type="button" onClick={() => inputRef.current?.click()} disabled={uploading} className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.025] px-3.5 text-xs font-semibold text-slate-200 transition hover:border-cyan-300/25 hover:bg-cyan-300/[0.04] disabled:opacity-50">
            {uploading ? <LoaderCircle size={14} className="animate-spin" /> : <UploadCloud size={14} />}{uploading ? "Uploading..." : "Change photo"}
          </button>
        </div>
      </section>

      {(["identity", "about", "contact"] as const).map((group) => {
        const groupFields = fields.filter((field) => field.group === group);
        const heading = group === "identity" ? "Identity" : group === "about" ? "Introduction" : "Contact details";
        return <section key={group} className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0d1421]">
          <div className="border-b border-white/[0.06] px-5 py-4 sm:px-6"><h2 className="text-sm font-semibold text-white">{heading}</h2><p className="mt-1 text-[11px] text-slate-500">{group === "identity" ? "Your name and professional headline." : group === "about" ? "A short introduction shown across your portfolio." : "Ways visitors can find and contact you."}</p></div>
          <div className="grid gap-x-5 gap-y-4 p-5 sm:grid-cols-2 sm:p-6">
            {groupFields.map((field) => <label key={field.name} className={`block ${field.textarea ? "sm:col-span-2" : ""}`}>
              <span className="mb-2 block text-xs font-medium text-slate-400">{field.label}</span>
              {field.textarea ? <textarea rows={4} className={`${inputCls} resize-y`} value={String(profile[field.name] ?? "")} onChange={(event) => setProfile({ ...profile, [field.name]: event.target.value })} /> : <input type={field.url ? "url" : "text"} className={inputCls} value={String(profile[field.name] ?? "")} onChange={(event) => setProfile({ ...profile, [field.name]: event.target.value })} />}
            </label>)}
          </div>
        </section>;
      })}

      {(error || saved) && <div className="space-y-2">{error && <p role="alert" className="rounded-xl border border-red-400/15 bg-red-400/[0.06] px-4 py-3 text-xs text-red-300">{error}</p>}{saved && <p role="status" className="flex items-center gap-2 rounded-xl border border-emerald-300/15 bg-emerald-300/[0.06] px-4 py-3 text-xs text-emerald-200"><Check size={14} />{t("savedSuccessfully")}</p>}</div>}
      <div className="sticky bottom-3 flex justify-end rounded-2xl border border-white/[0.08] bg-[#0a101b]/90 p-3 shadow-2xl shadow-black/30 backdrop-blur-xl">
        <button onClick={save} disabled={saving || uploading} className="inline-flex h-10 items-center gap-2 rounded-xl bg-cyan-300 px-5 text-xs font-bold text-slate-950 transition hover:bg-cyan-200 disabled:opacity-50">
          {saving ? <LoaderCircle size={14} className="animate-spin" /> : <Save size={14} />}{saving ? "Saving..." : t("save")}
        </button>
      </div>
    </div>
  );
}
