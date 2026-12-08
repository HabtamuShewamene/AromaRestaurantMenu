"use client";

import { useState } from "react";
import { CategoryRecord, MenuItemRecord, IngredientRecord, FoodIngredientRecord } from "@/shared/types/app";
import { X, Upload, Plus, Trash2, CheckCircle2, Languages, Loader2 } from "lucide-react";
import Image from "next/image";

type MenuFormProps = {
  categories: CategoryRecord[];
  ingredients?: IngredientRecord[];
  initialValues?: Partial<MenuItemRecord>;
  initialCategoryId?: string;
  submitLabel: string;
  onSubmit: (payload: {
    name: string;
    nameAm?: string;
    price: number;
    description: string;
    descriptionAm?: string;
    image: string;
    category?: string;
    categoryName?: string;
    categoryNameAm?: string;
    isAvailable: boolean;
    recipe?: FoodIngredientRecord[];
  }) => Promise<void>;
  onCancel?: () => void;
};

export default function MenuForm({
  categories,
  ingredients = [],
  initialValues,
  initialCategoryId = "",
  submitLabel,
  onSubmit,
  onCancel,
}: MenuFormProps) {
  const resolvedCategoryId =
    initialCategoryId ||
    initialValues?.categoryId ||
    (typeof initialValues?.category === "object" && initialValues?.category ? initialValues?.category.id : "") ||
    (typeof initialValues?.category === "string" ? initialValues?.category : "") ||
    "";

  const [name, setName] = useState(initialValues?.name ?? "");
  const [nameAm, setNameAm] = useState(initialValues?.nameAm ?? "");
  const [price, setPrice] = useState(initialValues?.price?.toString() ?? "");
  const [description, setDescription] = useState(initialValues?.description ?? "");
  const [descriptionAm, setDescriptionAm] = useState(initialValues?.descriptionAm ?? "");
  const [image, setImage] = useState(initialValues?.image ?? "");
  const [category, setCategory] = useState(resolvedCategoryId);
  const [categoryName, setCategoryName] = useState("");
  const [categoryNameAm, setCategoryNameAm] = useState("");
  const [isAvailable, setIsAvailable] = useState(initialValues?.isAvailable ?? true);
  
  // Recipe state
  const [recipe, setRecipe] = useState<FoodIngredientRecord[]>(initialValues?.recipe ?? []);
  const [selectedIng, setSelectedIng] = useState("");
  const [ingQty, setIngQty] = useState("");

  const [isSaving, setIsSaving] = useState(false);
  const [isTranslating, setIsTranslating] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleAutoTranslate = async () => {
    if (!name.trim() && !nameAm.trim() && !description.trim() && !descriptionAm.trim() && !categoryName.trim() && !categoryNameAm.trim()) {
      setError("Enter at least one English or Amharic field to auto-translate.");
      return;
    }

    setIsTranslating(true);
    setError("");

    try {
      const requests: Promise<Response>[] = [
        fetch("/api/admin/translate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            kind: "menu",
            name,
            nameAm,
            description,
            descriptionAm,
          }),
        }),
      ];

      const needsCategoryTranslation =
        category === "" && Boolean((categoryName.trim() && !categoryNameAm.trim()) || (categoryNameAm.trim() && !categoryName.trim()));

      if (needsCategoryTranslation) {
        requests.push(
          fetch("/api/admin/translate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              kind: "category",
              name: categoryName,
              nameAm: categoryNameAm,
            }),
          })
        );
      }

      const [menuRes, catRes] = await Promise.all(requests);
      const menuData = await menuRes.json();

      if (menuData) {
        if (menuData.name) setName(menuData.name);
        if (menuData.nameAm) setNameAm(menuData.nameAm);
        if (menuData.description) setDescription(menuData.description);
        if (menuData.descriptionAm) setDescriptionAm(menuData.descriptionAm);
      }

      if (!menuRes.ok) {
        throw new Error(menuData?.message || "Unable to auto-translate menu item");
      }

      if (catRes) {
        const catData = await catRes.json();
        if (catData?.name) setCategoryName(catData.name);
        if (catData?.nameAm) setCategoryNameAm(catData.nameAm);
        if (!catRes.ok) {
          throw new Error(catData?.message || "Unable to auto-translate category");
        }
      }
    } catch (translateErr) {
      setError(translateErr instanceof Error ? translateErr.message : "Auto-translate failed");
    } finally {
      setIsTranslating(false);
    }
  };

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setError("");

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
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Unable to upload image");
    } finally {
      setIsUploading(false);
      event.target.value = "";
    }
  };

  const handleAddIngredient = () => {
    if (!selectedIng || !ingQty) return;
    const qty = Number(ingQty);
    if (qty <= 0) return;

    if (recipe.some(r => r.ingredientId === selectedIng)) {
      alert("Ingredient already added. Remove it first to update quantity.");
      return;
    }

    setRecipe([...recipe, { ingredientId: selectedIng, quantity: qty }]);
    setSelectedIng("");
    setIngQty("");
  };

  const handleRemoveIngredient = (id: string) => {
    setRecipe(recipe.filter(r => r.ingredientId !== id));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSaving(true);
    setError("");
    setSuccess(false);

    try {
      if (!name.trim() || !nameAm.trim()) {
        throw new Error("Both English and Amharic item names are required. Use Auto-Translate or fill both fields.");
      }
      if (Number(price) < 0) throw new Error("Price cannot be negative.");
      if (!category && (!categoryName.trim() || !categoryNameAm.trim())) {
        throw new Error("Please select an existing category or fill both English and Amharic names for the new category.");
      }

      let finalImage = image.trim();
      const unsplashMatch = finalImage.match(/^https?:\/\/(?:www\.)?unsplash\.com\/photos\/(?:[\w-]+-)?([a-zA-Z0-9_-]+)/i);
      if (unsplashMatch && unsplashMatch[1]) {
        finalImage = `https://images.unsplash.com/photo-${unsplashMatch[1]}?auto=format&fit=crop&w=800&q=80`;
      }

      await onSubmit({
        name: name.trim(),
        nameAm: nameAm.trim(),
        price: Number(price),
        description: description.trim(),
        descriptionAm: descriptionAm.trim() || undefined,
        image: finalImage,
        category: category || undefined,
        categoryName: category ? undefined : categoryName.trim() || undefined,
        categoryNameAm: category ? undefined : categoryNameAm.trim() || undefined,
        isAvailable,
        recipe,
      });

      setSuccess(true);
      if (!initialValues?.id) {
        // Only clear if creating a new item
        setName("");
        setNameAm("");
        setPrice("");
        setDescription("");
        setDescriptionAm("");
        setImage("");
        setCategory("");
        setCategoryName("");
        setCategoryNameAm("");
        setIsAvailable(true);
        setRecipe([]);
        setTimeout(() => setSuccess(false), 3000);
      }
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Unable to save menu item");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col h-full bg-card md:rounded-3xl md:border md:border-border overflow-hidden shadow-2xl">
      {/* ── Form Header ── */}
      <div className="flex items-center justify-between p-4 md:p-6 border-b border-border bg-card sticky top-0 z-10">
        <div>
          <h2 className="text-xl md:text-2xl font-bold text-foreground">
            {initialValues?.id ? "Edit Menu Item" : "Create Menu Item"}
          </h2>
          <p className="text-xs md:text-sm text-muted-foreground mt-1">
            {initialValues?.id ? "Update the details of this item." : "Add a new dish to your menu."}
          </p>
        </div>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="p-2 rounded-full bg-secondary text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* ── Form Body ── */}
      <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-8">
        
        {/* Messages */}
        {error && (
          <div className="p-4 rounded-xl bg-destructive/10 border border-destructive/30 text-destructive text-sm font-medium">
            {error}
          </div>
        )}
        {success && (
          <div className="p-4 rounded-xl bg-primary/10 border border-primary/30 text-primary text-sm font-medium flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5" />
            Item successfully saved!
          </div>
        )}

        {/* ── Core Details ── */}
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2">
            <div>
              <h3 className="text-sm font-bold text-foreground uppercase tracking-wider">
                Core Details (English & Amharic)
              </h3>
              <p className="text-[11px] text-muted-foreground mt-0.5">
                Both English and Amharic names are required. Type one side and auto-translate or enter both manually.
              </p>
            </div>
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
          
          <div className="grid gap-5 md:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground">Item Name (English) *</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Avocado Toast"
                className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground outline-none transition-all focus:border-primary focus:ring-1 focus:ring-primary/50"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground">Item Name (Amharic) *</label>
              <input
                value={nameAm}
                onChange={(e) => setNameAm(e.target.value)}
                placeholder="e.g. አቮካዶ ቶስት"
                className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground outline-none transition-all focus:border-primary focus:ring-1 focus:ring-primary/50 font-amharic"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground">Price (ETB) *</label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="0.00"
                className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground outline-none transition-all focus:border-primary focus:ring-1 focus:ring-primary/50"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground">Category *</label>
              <div className="flex gap-2">
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="flex-1 rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground outline-none transition-all focus:border-primary focus:ring-1 focus:ring-primary/50"
                >
                  <option value="">Select or create new...</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nameAm ? `${c.name} (${c.nameAm})` : c.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {category === "" && (
              <>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-muted-foreground">New Category Name (English) *</label>
                  <input
                    value={categoryName}
                    onChange={(e) => setCategoryName(e.target.value)}
                    placeholder="e.g. Breakfast"
                    className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground outline-none transition-all focus:border-primary focus:ring-1 focus:ring-primary/50"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-muted-foreground">New Category Name (Amharic) *</label>
                  <input
                    value={categoryNameAm}
                    onChange={(e) => setCategoryNameAm(e.target.value)}
                    placeholder="e.g. ቁርስ"
                    className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground outline-none transition-all focus:border-primary focus:ring-1 focus:ring-primary/50 font-amharic"
                    required
                  />
                </div>
              </>
            )}

            <div className="space-y-1.5 md:col-span-2">
              <label className="text-xs font-semibold text-muted-foreground">Description (English)</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe the dish in English..."
                rows={2}
                className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground outline-none transition-all focus:border-primary focus:ring-1 focus:ring-primary/50 resize-none"
              />
            </div>

            <div className="space-y-1.5 md:col-span-2">
              <label className="text-xs font-semibold text-muted-foreground">Description (Amharic)</label>
              <textarea
                value={descriptionAm}
                onChange={(e) => setDescriptionAm(e.target.value)}
                placeholder="ስለ ምግቡ በአማርኛ ይግለጹ..."
                rows={2}
                className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground outline-none transition-all focus:border-primary focus:ring-1 focus:ring-primary/50 resize-none font-amharic"
              />
            </div>
          </div>
        </div>

        {/* ── Image & Status ── */}
        <div className="space-y-5">
          <h3 className="text-sm font-bold text-foreground uppercase tracking-wider border-b border-border pb-2">
            Presentation & Status
          </h3>
          
          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground">Item Image</label>
              <div className="flex flex-col gap-3">
                {image ? (
                  <div className="relative h-32 w-full rounded-xl overflow-hidden border border-border">
                    <Image src={image} alt="Preview" fill className="object-cover" unoptimized />
                    <button
                      type="button"
                      onClick={() => setImage("")}
                      className="absolute top-2 right-2 p-1.5 rounded-full bg-black/60 text-white hover:bg-destructive transition-colors cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <label className="flex flex-col items-center justify-center h-32 w-full rounded-xl border-2 border-dashed border-border bg-secondary hover:bg-secondary/70 transition-colors cursor-pointer text-muted-foreground hover:text-foreground hover:border-primary/50 group">
                    {isUploading ? (
                      <span className="text-sm font-medium animate-pulse">Uploading...</span>
                    ) : (
                      <>
                        <Upload className="w-6 h-6 mb-2 text-muted-foreground group-hover:text-primary transition-colors" />
                        <span className="text-xs font-medium">Click to upload image</span>
                      </>
                    )}
                    <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" disabled={isUploading} />
                  </label>
                )}
                <input
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                  placeholder="Or paste an image URL"
                  className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-xs text-foreground outline-none focus:border-primary"
                />
              </div>
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-muted-foreground">Visibility</label>
                <button
                  type="button"
                  onClick={() => setIsAvailable(!isAvailable)}
                  className={`w-full flex items-center justify-between px-4 py-3.5 rounded-xl border transition-all cursor-pointer ${
                    isAvailable
                      ? "bg-primary/10 border-primary/30 text-primary"
                      : "bg-destructive/10 border-destructive/30 text-destructive"
                  }`}
                >
                  <span className="font-bold text-sm">
                    {isAvailable ? "Available on Menu" : "Hidden from Menu"}
                  </span>
                  <div className={`w-3 h-3 rounded-full ${isAvailable ? "bg-primary" : "bg-destructive"}`} />
                </button>
                <p className="text-[10px] text-muted-foreground mt-1">
                  Hidden items will not appear on the customer storefront.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* ── Recipe (Optional) ── */}
        {ingredients.length > 0 && (
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-foreground uppercase tracking-wider border-b border-border pb-2">
              Inventory Recipe (Optional)
            </h3>
            
            <div className="flex flex-col sm:flex-row gap-2">
              <select
                value={selectedIng}
                onChange={(e) => setSelectedIng(e.target.value)}
                className="flex-1 rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground outline-none focus:border-primary"
              >
                <option value="">Select ingredient...</option>
                {ingredients.map((i) => (
                  <option key={i.id} value={i.id}>{i.name} ({i.unit})</option>
                ))}
              </select>
              <input
                type="number"
                min="0"
                step="0.01"
                value={ingQty}
                onChange={(e) => setIngQty(e.target.value)}
                placeholder="Quantity"
                className="w-full sm:w-28 rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground outline-none focus:border-primary"
              />
              <button
                type="button"
                onClick={handleAddIngredient}
                className="rounded-xl bg-secondary px-4 py-2.5 text-sm font-bold text-foreground hover:bg-secondary/70 transition-colors flex items-center justify-center gap-1 shrink-0 cursor-pointer"
              >
                <Plus className="w-4 h-4" /> Add
              </button>
            </div>

            {recipe.length > 0 && (
              <div className="space-y-2 mt-3">
                {recipe.map((r, idx) => {
                  const ingDef = ingredients.find((i) => i.id === r.ingredientId);
                  return (
                    <div key={idx} className="flex items-center justify-between rounded-xl border border-border bg-secondary/50 p-3">
                      <div className="text-sm">
                        <span className="font-bold text-foreground">{ingDef?.name || "Unknown"}</span>
                        <span className="text-muted-foreground ml-2">
                          {r.quantity} {ingDef?.unit}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveIngredient(r.ingredientId)}
                        className="p-1.5 rounded-lg text-destructive hover:bg-destructive/10 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* ── Form Footer Actions ── */}
      <div className="p-4 md:p-6 border-t border-border bg-card flex gap-3 sticky bottom-0">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={isSaving}
            className="flex-1 py-3.5 rounded-xl border border-border text-muted-foreground font-bold hover:text-foreground hover:bg-secondary transition-colors cursor-pointer"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={isSaving}
          className="flex-[2] py-3.5 rounded-xl bg-primary text-primary-foreground font-black tracking-wide uppercase hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_4px_14px_rgba(78,155,38,0.3)] cursor-pointer"
        >
          {isSaving ? "Saving..." : submitLabel}
        </button>
      </div>
    </form>
  );
}
