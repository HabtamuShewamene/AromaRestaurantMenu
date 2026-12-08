"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { CategoryRecord } from "@/shared/types/app";
import { Pencil, Trash2, Plus, X, Upload, Languages, Loader2 } from "lucide-react";

export default function CategoryManager() {
  const [categories, setCategories] = useState<CategoryRecord[]>([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<CategoryRecord | null>(null);

  // Form State
  const [name, setName] = useState("");
  const [nameAm, setNameAm] = useState("");
  const [image, setImage] = useState("");
  const [description, setDescription] = useState("");
  const [descriptionAm, setDescriptionAm] = useState("");
  const [status, setStatus] = useState(true);
  const [orderIndex, setOrderIndex] = useState("0");

  const [message, setMessage] = useState("");
  const [formError, setFormError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isTranslating, setIsTranslating] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");

  const fetchCategories = async () => {
    try {
      const categoriesResponse = await fetch("/api/categories?fresh=1");
      const categoriesData = await categoriesResponse.json().catch(() => []);
      return Array.isArray(categoriesData) ? categoriesData : [];
    } catch {
      return [];
    }
  };

  useEffect(() => {
    let isMounted = true;
    const loadInitialData = async () => {
      setIsLoading(true);
      const categoriesData = await fetchCategories();
      if (!isMounted) return;
      setCategories(categoriesData);
      setIsLoading(false);
    };
    void loadInitialData();
    return () => { isMounted = false; };
  }, []);

  const openNewForm = () => {
    setEditingCategory(null);
    setName("");
    setNameAm("");
    setImage("");
    setDescription("");
    setDescriptionAm("");
    setStatus(true);
    setOrderIndex(String(categories.length));
    setUploadError("");
    setIsFormOpen(true);
  };

  const openEditForm = (category: CategoryRecord) => {
    setEditingCategory(category);
    setName(category.name);
    setNameAm(category.nameAm ?? "");
    setImage(category.image ?? "");
    setDescription(category.description ?? "");
    setDescriptionAm(category.descriptionAm ?? "");
    setStatus(category.status ?? true);
    setOrderIndex(category.orderIndex?.toString() ?? "0");
    setUploadError("");
    setIsFormOpen(true);
  };

  const closeForm = () => {
    setIsFormOpen(false);
    setEditingCategory(null);
    setUploadError("");
    setFormError("");
  };

  const handleAutoTranslate = async () => {
    if (!name.trim() && !nameAm.trim() && !description.trim() && !descriptionAm.trim()) {
      setFormError("Enter at least one English or Amharic field to auto-translate.");
      return;
    }

    setIsTranslating(true);
    setFormError("");

    try {
      const res = await fetch("/api/admin/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "category",
          name,
          nameAm,
          description,
          descriptionAm,
        }),
      });
      const data = await res.json();

      if (data) {
        if (data.name) setName(data.name);
        if (data.nameAm) setNameAm(data.nameAm);
        if (data.description) setDescription(data.description);
        if (data.descriptionAm) setDescriptionAm(data.descriptionAm);
      }

      if (!res.ok) {
        throw new Error(data?.message || "Unable to auto-translate category");
      }
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Auto-translate failed");
    } finally {
      setIsTranslating(false);
    }
  };

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setUploadError("");

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Unable to upload image");
      }

      setImage(data.imageUrl);
    } catch (err: any) {
      setUploadError(err.message || "Failed to upload image");
    } finally {
      setIsUploading(false);
      event.target.value = "";
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError("");
    setMessage("");

    if (!name.trim() || !nameAm.trim()) {
      setFormError("Both English and Amharic category names are required. Use Auto-Translate or fill both fields.");
      return;
    }

    setIsSaving(true);

    let finalImage = image.trim();
    const unsplashMatch = finalImage.match(/^https?:\/\/(?:www\.)?unsplash\.com\/photos\/(?:[\w-]+-)?([a-zA-Z0-9_-]+)/i);
    if (unsplashMatch && unsplashMatch[1]) {
      finalImage = `https://images.unsplash.com/photo-${unsplashMatch[1]}?auto=format&fit=crop&w=800&q=80`;
    }

    const payload = {
      name: name.trim(),
      nameAm: nameAm.trim(),
      image: finalImage || undefined,
      description: description.trim() || undefined,
      descriptionAm: descriptionAm.trim() || undefined,
      status,
      orderIndex: parseInt(orderIndex, 10) || 0,
    };

    try {
      const isEdit = Boolean(editingCategory);
      const response = await fetch(isEdit ? `/api/categories/${editingCategory!.id}` : "/api/categories", {
        method: isEdit ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message ?? "Unable to save category.");

      setCategories((prev) =>
        isEdit ? prev.map((c) => (c.id === data.id ? data : c)) : [...prev, data]
      );
      closeForm();
    } catch (err: any) {
      setFormError(err.message || "An error occurred.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (category: CategoryRecord, usageCount: number) => {
    if (usageCount > 0) {
      alert(`This category contains ${usageCount} menu items. Move these items to another category before deleting it.`);
      return;
    }

    if (!confirm(`Are you sure you want to delete the "${category.name}" category?`)) return;

    const prevCategories = categories;
    setCategories((curr) => curr.filter((c) => c.id !== category.id));

    const response = await fetch(`/api/categories/${category.id}`, { method: "DELETE" });
    if (!response.ok) {
      setCategories(prevCategories);
      const data = await response.json();
      alert(data.message ?? "Unable to delete category.");
    }
  };

  // Prevent background scrolling on mobile when form is open
  useEffect(() => {
    if (isFormOpen) document.body.style.overflow = "hidden";
    else document.body.style.overflow = "unset";
    return () => { document.body.style.overflow = "unset"; };
  }, [isFormOpen]);

  // Sort categories safely by orderIndex then by name
  const safeCategories = Array.isArray(categories) ? categories : [];
  const sortedCategories = [...safeCategories].sort((a, b) => {
    if (a.orderIndex !== b.orderIndex) return (a.orderIndex || 0) - (b.orderIndex || 0);
    return a.name.localeCompare(b.name);
  });

  return (
    <div className="relative min-h-screen">
      {/* ── Page Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 mb-5 md:mb-7">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-foreground tracking-tight">Categories</h1>
          <p className="text-sm text-muted-foreground mt-1 hidden sm:block">
            Organize your menu into clear, navigable sections.
          </p>
        </div>
        <button
          onClick={openNewForm}
          className="flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-primary text-primary-foreground font-bold tracking-wide uppercase hover:bg-[#7bc235] transition-transform active:scale-95 shadow-[0_4px_14px_rgba(139,212,63,0.3)] w-full sm:w-auto"
        >
          <Plus className="w-5 h-5" />
          <span>Add Category</span>
        </button>
      </div>

      {/* ── Content Grid ── */}
      {isLoading ? (
        <div className="grid gap-6 grid-cols-1 md:grid-cols-2">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-48 rounded-3xl bg-card border border-border animate-pulse" />
          ))}
        </div>
      ) : sortedCategories.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 px-4 text-center rounded-3xl border border-dashed border-border bg-card/50">
          <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center mb-4 text-2xl">
            📂
          </div>
          <h3 className="text-xl font-bold text-foreground">No categories yet</h3>
          <p className="text-muted-foreground text-sm max-w-md mt-2 mb-6">
            Create categories to help customers find what they are looking for quickly.
          </p>
          <button onClick={openNewForm} className="px-6 py-2.5 rounded-full bg-primary text-primary-foreground font-bold text-sm hover:bg-primary/90 transition-colors cursor-pointer">
            Create Category
          </button>
        </div>
      ) : (
        <div className="grid gap-3 sm:gap-5 grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 pb-10">
          {sortedCategories.map((category) => {
            const usageCount = category.itemCount ?? category._count?.menuItems ?? 0;

            return (
              <article key={category.id} className="bg-card rounded-3xl border border-border overflow-hidden flex flex-col justify-between transition-all hover:border-primary/40 hover:shadow-md relative">
                {/* ── Image & Badges ── */}
                <div className="relative h-28 sm:h-40 w-full bg-secondary border-b border-border">
                  {category.image ? (
                    <Image
                      src={category.image}
                      alt={category.name}
                      fill
                      unoptimized
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-secondary text-3xl">
                      📂
                    </div>
                  )}
                  {/* Status Badge */}
                  <div className="absolute top-2 left-2 sm:top-3 sm:left-3 flex items-center gap-1 sm:gap-1.5 px-2 py-1 sm:px-2.5 sm:py-1 rounded-full bg-black/70 backdrop-blur-md border border-white/10">
                    <div className={`w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full ${category.status !== false ? "bg-[#8BD43F]" : "bg-[#D95C5C]"}`} />
                    <span className="text-[8px] sm:text-[10px] font-bold text-white uppercase tracking-wider">
                      {category.status !== false ? "Active" : "Hidden"}
                    </span>
                  </div>
                  <div className="absolute top-2 right-2 sm:top-3 sm:right-3 px-1.5 py-0.5 sm:px-2 sm:py-1 rounded-full bg-primary text-primary-foreground text-[8px] sm:text-[10px] font-bold uppercase tracking-widest shadow-lg">
                    {usageCount} item{usageCount !== 1 ? "s" : ""}
                  </div>
                </div>

                <div className="p-3 sm:p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="text-sm sm:text-lg font-bold text-foreground leading-tight mb-1">{category.name}</h3>
                    {category.nameAm && (
                      <p className="text-xs text-primary font-amharic mb-1">{category.nameAm}</p>
                    )}
                    {category.description && (
                      <p className="text-[10px] sm:text-sm text-muted-foreground mt-1 line-clamp-2">{category.description}</p>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between px-3 pb-3 sm:px-5 sm:pb-5 gap-2">
                  <button onClick={() => openEditForm(category)} className="flex-1 py-1.5 sm:py-2.5 rounded-xl bg-primary/10 text-primary border border-primary/20 font-bold text-xs sm:text-sm hover:bg-primary hover:text-primary-foreground transition-colors flex items-center justify-center gap-1.5 sm:gap-2 cursor-pointer">
                    <Pencil className="w-3 h-3 sm:w-4 sm:h-4" /> <span className="hidden sm:inline">Edit</span><span className="sm:hidden">Edit</span>
                  </button>
                  <button onClick={() => handleDelete(category, usageCount)} className="p-1.5 sm:p-2.5 rounded-xl border border-border text-destructive hover:bg-destructive/10 transition-colors cursor-pointer">
                    <Trash2 className="w-4 h-4 sm:w-5 sm:h-5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* ── Form Overlay ── */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center sm:p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity" onClick={closeForm} />
          <div className="relative w-full max-w-lg max-h-[90vh] md:max-h-[85vh] h-full sm:h-auto animate-in slide-in-from-bottom-full md:slide-in-from-bottom-10 md:fade-in duration-300 rounded-t-3xl sm:rounded-3xl shadow-2xl flex flex-col bg-card md:border md:border-border overflow-hidden">
            
            <div className="flex items-center justify-between p-4 md:p-6 border-b border-border sticky top-0 bg-card z-10">
              <div>
                <h2 className="text-xl md:text-2xl font-bold text-foreground">{editingCategory ? "Edit Category" : "Create Category"}</h2>
                <p className="text-xs md:text-sm text-muted-foreground mt-1">Configure section details.</p>
              </div>
              <button onClick={closeForm} className="p-2 rounded-full bg-secondary text-muted-foreground hover:text-foreground transition-colors cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 md:p-6">
              <form id="category-form" onSubmit={handleSubmit} className="space-y-5">
                {formError && (
                  <div className="p-3.5 rounded-xl bg-destructive/10 border border-destructive/30 text-destructive text-xs sm:text-sm font-medium">
                    {formError}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-border">
                  <p className="text-[11px] text-muted-foreground">
                    Both English and Amharic names are required.
                  </p>
                  <button
                    type="button"
                    onClick={handleAutoTranslate}
                    disabled={isTranslating}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-primary/10 border border-primary/25 text-primary text-xs font-bold hover:bg-primary hover:text-primary-foreground transition-colors disabled:opacity-50 cursor-pointer shrink-0"
                  >
                    {isTranslating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Languages className="w-3.5 h-3.5" />}
                    <span>{isTranslating ? "Translating..." : "Auto-Translate EN ↔ አማ"}</span>
                  </button>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-muted-foreground">Name (English) *</label>
                  <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Main Course" className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground outline-none transition-all focus:border-primary" required />
                </div>
                
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-muted-foreground">Name (Amharic) *</label>
                  <input value={nameAm} onChange={(e) => setNameAm(e.target.value)} placeholder="e.g. ዋና ምግብ" className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground outline-none transition-all focus:border-primary font-amharic" required />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-muted-foreground">Description (English)</label>
                  <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Brief description of this section" rows={2} className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground outline-none transition-all focus:border-primary resize-none" />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-muted-foreground">Description (Amharic)</label>
                  <textarea value={descriptionAm} onChange={(e) => setDescriptionAm(e.target.value)} placeholder="የዚህ ክፍል አጭር መግለጫ" rows={2} className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground outline-none transition-all focus:border-primary resize-none font-amharic" />
                </div>

                {/* Category Image with file upload & preview */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-muted-foreground">Category Image</label>
                  <div className="flex flex-col gap-3">
                    {image ? (
                      <div className="relative h-28 w-full rounded-xl overflow-hidden border border-border">
                        <Image src={image} alt="Preview" fill unoptimized className="object-cover" />
                        <button
                          type="button"
                          onClick={() => setImage("")}
                          className="absolute top-2 right-2 p-1.5 rounded-full bg-black/60 text-white hover:bg-destructive transition-colors cursor-pointer"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <label className="flex flex-col items-center justify-center h-28 w-full rounded-xl border-2 border-dashed border-border bg-secondary hover:bg-secondary/70 transition-colors cursor-pointer text-muted-foreground hover:text-foreground hover:border-primary/50 group">
                        {isUploading ? (
                          <span className="text-xs font-medium animate-pulse">Uploading to Cloudinary...</span>
                        ) : (
                          <>
                            <Upload className="w-5 h-5 mb-1.5 text-muted-foreground group-hover:text-primary transition-colors" />
                            <span className="text-xs font-medium">Click to upload image</span>
                          </>
                        )}
                        <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" disabled={isUploading} />
                      </label>
                    )}

                    {uploadError && <p className="text-xs text-destructive">{uploadError}</p>}

                    <input
                      value={image}
                      onChange={(e) => setImage(e.target.value)}
                      placeholder="Or paste an image URL"
                      className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-xs text-foreground outline-none focus:border-primary"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-muted-foreground">Display Order</label>
                    <input type="number" value={orderIndex} onChange={(e) => setOrderIndex(e.target.value)} placeholder="0" className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground outline-none transition-all focus:border-primary" />
                    <p className="text-[10px] text-muted-foreground">Lower numbers appear first.</p>
                  </div>
                  
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-muted-foreground">Visibility</label>
                    <button type="button" onClick={() => setStatus(!status)} className={`w-full flex items-center justify-between px-4 py-3.5 rounded-xl border transition-all cursor-pointer ${status ? "bg-primary/10 border-primary/30 text-primary" : "bg-destructive/10 border-destructive/30 text-destructive"}`}>
                      <span className="font-bold text-sm">{status ? "Active" : "Hidden"}</span>
                      <div className={`w-3 h-3 rounded-full ${status ? "bg-primary" : "bg-destructive"}`} />
                    </button>
                  </div>
                </div>
              </form>
            </div>

            <div className="p-4 md:p-6 border-t border-border bg-card sticky bottom-0">
              <button type="submit" form="category-form" disabled={isSaving || isUploading} className="w-full py-3.5 rounded-xl bg-primary text-primary-foreground font-black tracking-wide uppercase hover:bg-primary/90 transition-colors disabled:opacity-50 cursor-pointer shadow-md">
                {isSaving ? "Saving..." : (editingCategory ? "Update Category" : "Create Category")}
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
