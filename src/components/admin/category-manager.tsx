"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  CornerDownRight,
  Edit3,
  FolderPlus,
  Plus,
  Save,
  Trash2,
  X,
} from "lucide-react";
import {
  deleteCategoryAction,
  saveCategoryAction,
} from "@/app/admin/actions";
import { generateSlug } from "@/lib/utils/slug";
import type { Category } from "@/types/database";

interface CategoryManagerProps {
  categories: Category[];
}

export function CategoryManager({ categories }: CategoryManagerProps) {
  const router = useRouter();
  const nameInputRef = useRef<HTMLInputElement>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [parentId, setParentId] = useState<string>("");
  const [sortOrder, setSortOrder] = useState<number>(1);
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Khung thêm nhanh danh mục con trực tiếp ngay dưới danh mục gốc
  const [quickParentId, setQuickParentId] = useState<string | null>(null);
  const [quickChildName, setQuickChildName] = useState("");
  const [quickChildSlug, setQuickChildSlug] = useState("");

  const parentCategories = categories.filter((c) => !c.parent_id);

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setSlug("");
    setParentId("");
    setSortOrder(parentCategories.length + 1);
  };

  const handleStartAddRoot = () => {
    setEditingId(null);
    setName("");
    setSlug("");
    setParentId("");
    setSortOrder(parentCategories.length + 1);
    setErrorMsg(null);
    setSuccessMsg(null);
    nameInputRef.current?.focus();
  };

  const handleStartAddChild = (parent: Category) => {
    const existingChildren = categories.filter(
      (c) => c.parent_id === parent.id
    );
    // Mở cả khung nhập nhanh ngay dưới danh mục cha và chuẩn bị sẵn form bên trái
    setQuickParentId(parent.id);
    setQuickChildName("");
    setQuickChildSlug("");

    setEditingId(null);
    setName("");
    setSlug("");
    setParentId(parent.id);
    setSortOrder(existingChildren.length + 1);
    setErrorMsg(null);
    setSuccessMsg(null);
  };

  const handleStartEdit = (cat: Category) => {
    setEditingId(cat.id);
    setName(cat.name);
    setSlug(cat.slug);
    setParentId(cat.parent_id ?? "");
    setSortOrder(cat.sort_order);
    setErrorMsg(null);
    setSuccessMsg(null);
    nameInputRef.current?.focus();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setBusy(true);

    try {
      const currentParentId = parentId || null;
      const res = await saveCategoryAction({
        id: editingId ?? undefined,
        name,
        slug: slug || generateSlug(name),
        parent_id: currentParentId,
        sort_order: sortOrder,
      });

      if (!res.success) {
        setErrorMsg(res.error || "Không thể lưu danh mục.");
        return;
      }

      const selectedParent = parentCategories.find(
        (p) => p.id === currentParentId
      );

      setSuccessMsg(
        editingId
          ? "Đã cập nhật danh mục thành công!"
          : selectedParent
          ? `Đã thêm danh mục con "${name}" vào "${selectedParent.name}"! Bạn có thể nhập tiếp mục con khác.`
          : `Đã tạo danh mục gốc "${name}" thành công!`
      );

      if (!editingId && currentParentId) {
        // Giữ nguyên danh mục cha để admin có thể tạo liên tiếp nhiều danh mục con (VD: TOEIC, IELTS, Truyện...)
        setName("");
        setSlug("");
        setSortOrder((prev) => prev + 1);
        nameInputRef.current?.focus();
      } else {
        resetForm();
      }

      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  const handleQuickAddChildSubmit = async (
    e: React.FormEvent,
    parent: Category
  ) => {
    e.preventDefault();
    if (!quickChildName.trim()) return;

    setErrorMsg(null);
    setSuccessMsg(null);
    setBusy(true);

    try {
      const existingChildren = categories.filter(
        (c) => c.parent_id === parent.id
      );
      const res = await saveCategoryAction({
        name: quickChildName.trim(),
        slug: quickChildSlug.trim() || generateSlug(quickChildName),
        parent_id: parent.id,
        sort_order: existingChildren.length + 1,
      });

      if (!res.success) {
        setErrorMsg(res.error || "Không thể thêm danh mục con.");
        return;
      }

      setSuccessMsg(
        `Đã thêm mục con "${quickChildName.trim()}" vào "${parent.name}"! Bạn có thể gõ tiếp mục con khác.`
      );
      setQuickChildName("");
      setQuickChildSlug("");
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (cat: Category) => {
    const confirmed = window.confirm(
      `Bạn có chắc chắn muốn xóa danh mục "${cat.name}" không?`
    );
    if (!confirmed) return;

    setBusy(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const res = await deleteCategoryAction(cat.id);
      if (!res.success) {
        setErrorMsg(res.error || "Không thể xóa danh mục.");
        return;
      }
      setSuccessMsg(`Đã xóa danh mục "${cat.name}".`);
      if (editingId === cat.id) {
        resetForm();
      }
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  const selectedParentObj = parentCategories.find((p) => p.id === parentId);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
      {/* Cột trái: Form Thêm / Sửa danh mục */}
      <div className="lg:col-span-5 glass-card p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] pb-3">
          <h2 className="text-base font-semibold text-[var(--text)] flex items-center gap-2">
            <FolderPlus className="w-4 h-4 text-[var(--primary-strong)]" />
            <span>
              {editingId
                ? "Chỉnh sửa danh mục"
                : selectedParentObj
                ? `Thêm mục con cho: ${selectedParentObj.name}`
                : "Thêm danh mục mới"}
            </span>
          </h2>

          {(editingId || parentId) && (
            <button
              type="button"
              onClick={handleStartAddRoot}
              className="text-xs font-semibold text-primary hover:text-navy inline-flex items-center gap-1 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>Chuyển về tạo danh mục gốc</span>
            </button>
          )}
        </div>

        {/* Hai nút chọn nhanh chế độ tạo */}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={handleStartAddRoot}
            className={`py-2 px-3 rounded-md text-xs font-semibold border transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
              !editingId && !parentId
                ? "bg-navy text-white border-navy"
                : "bg-banner/60 text-navy border-slate-200 hover:bg-banner"
            }`}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Tạo danh mục gốc</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setEditingId(null);
              setName("");
              setSlug("");
              if (!parentId && parentCategories[0]) {
                setParentId(parentCategories[0].id);
              }
              nameInputRef.current?.focus();
            }}
            className={`py-2 px-3 rounded-md text-xs font-semibold border transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
              !editingId && Boolean(parentId)
                ? "bg-primary text-white border-primary"
                : "bg-banner/60 text-navy border-slate-200 hover:bg-banner"
            }`}
          >
            <CornerDownRight className="w-3.5 h-3.5" />
            <span>Tạo danh mục con</span>
          </button>
        </div>

        {errorMsg && (
          <div className="p-3 rounded-md bg-red-50 border border-red-200 text-xs text-red-700 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="p-3 rounded-md bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Thuộc danh mục cha
            </label>
            <select
              value={parentId}
              onChange={(e) => setParentId(e.target.value)}
              className="w-full px-3 py-2 rounded-md border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-primary"
            >
              <option value="">-- Không (Là danh mục gốc) --</option>
              {parentCategories
                .filter((p) => p.id !== editingId)
                .map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Tên danh mục <span className="text-red-500">*</span>
            </label>
            <input
              ref={nameInputRef}
              type="text"
              required
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (!editingId) {
                  setSlug(generateSlug(e.target.value));
                }
              }}
              placeholder={
                selectedParentObj
                  ? `VD: TOEIC, IELTS, Truyện... (con của ${selectedParentObj.name})`
                  : "VD: Ngoại ngữ, Công nghệ thông tin..."
              }
              className="w-full px-3 py-2 rounded-md border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-primary"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Đường dẫn (Slug) <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="vd: toeic-ielts"
                className="w-full px-3 py-2 rounded-md border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-primary"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Thứ tự
              </label>
              <input
                type="number"
                value={sortOrder}
                onChange={(e) =>
                  setSortOrder(Number.parseInt(e.target.value || "0", 10))
                }
                className="w-full px-3 py-2 rounded-md border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-primary"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={busy}
            className="w-full py-2.5 px-4 rounded-md bg-primary hover:bg-primary-hover text-white font-semibold text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>
              {busy
                ? "Đang lưu..."
                : editingId
                ? "Cập nhật danh mục"
                : selectedParentObj
                ? `Thêm mục con vào "${selectedParentObj.name}"`
                : "Thêm danh mục gốc"}
            </span>
          </button>
        </form>
      </div>

      {/* Cột phải: Danh sách danh mục kèm nút + Thêm mục con ở từng danh mục gốc */}
      <div className="lg:col-span-7 glass-card overflow-hidden">
        <div className="px-6 py-4 border-b border-[var(--border)] flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-[var(--text)]">
              Danh sách danh mục ({categories.length})
            </h2>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              Bấm nút <strong>+ Mục con</strong> ở bất kỳ danh mục gốc nào để
              thêm nhiều danh mục con (TOEIC, IELTS, Truyện...)
            </p>
          </div>
        </div>

        <div className="divide-y divide-slate-100">
          {parentCategories.map((parent) => {
            const children = categories.filter(
              (c) => c.parent_id === parent.id
            );
            const isQuickAddingHere = quickParentId === parent.id;

            return (
              <div key={parent.id}>
                {/* Dòng danh mục gốc */}
                <div className="px-5 py-3 flex flex-wrap items-center justify-between gap-3 hover:bg-slate-50">
                  <div>
                    <span
                      translate="no"
                      className="font-bold text-sm text-navy"
                    >
                      {parent.name}
                    </span>
                    <span className="text-xs text-slate-500 ml-2">
                      /{parent.slug} · Thứ tự: {parent.sort_order} ·{" "}
                      <strong>{children.length} mục con</strong>
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {/* Nút + Thêm danh mục con ngay tại danh mục gốc */}
                    <button
                      type="button"
                      onClick={() => handleStartAddChild(parent)}
                      className="px-2.5 py-1 rounded bg-primary hover:bg-primary-hover text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors shadow-2xs"
                      title={`Thêm danh mục con cho ${parent.name}`}
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Mục con</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleStartEdit(parent)}
                      className="px-2.5 py-1 rounded bg-banner text-navy hover:bg-slate-200 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Sửa</span>
                    </button>

                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleDelete(parent)}
                      className="p-1.5 rounded bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 cursor-pointer"
                      title="Xóa danh mục"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Khung nhập nhanh nhiều danh mục con trực tiếp dưới danh mục gốc */}
                {isQuickAddingHere && (
                  <form
                    onSubmit={(e) => handleQuickAddChildSubmit(e, parent)}
                    className="pl-8 pr-5 py-3 bg-banner/70 border-t border-slate-200 flex flex-col sm:flex-row items-stretch sm:items-center gap-2"
                  >
                    <input
                      type="text"
                      required
                      autoFocus
                      value={quickChildName}
                      onChange={(e) => {
                        setQuickChildName(e.target.value);
                        setQuickChildSlug(generateSlug(e.target.value));
                      }}
                      placeholder={`Nhập tên mục con cho "${parent.name}" (VD: TOEIC, IELTS, Truyện...)`}
                      className="flex-1 px-3 py-1.5 rounded border border-slate-300 bg-white text-xs text-slate-900 focus:outline-none focus:border-primary"
                    />
                    <input
                      type="text"
                      value={quickChildSlug}
                      onChange={(e) => setQuickChildSlug(e.target.value)}
                      placeholder="slug-tu-dong"
                      className="sm:w-36 px-2.5 py-1.5 rounded border border-slate-300 bg-white text-xs text-slate-700 focus:outline-none focus:border-primary"
                    />
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="submit"
                        disabled={busy}
                        className="px-3 py-1.5 rounded bg-primary hover:bg-primary-hover text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                      >
                        {busy ? "Đang lưu..." : "+ Lưu mục con"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setQuickParentId(null)}
                        className="px-2.5 py-1.5 rounded bg-white border border-slate-300 text-slate-600 hover:bg-slate-100 text-xs font-medium cursor-pointer"
                      >
                        Đóng
                      </button>
                    </div>
                  </form>
                )}

                {/* Danh sách tất cả danh mục con của danh mục gốc này */}
                {children.map((child) => (
                  <div
                    key={child.id}
                    className="pl-9 pr-5 py-2.5 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <CornerDownRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <div className="truncate">
                        <span
                          translate="no"
                          className="text-sm font-medium text-slate-800"
                        >
                          {child.name}
                        </span>
                        <span className="text-xs text-slate-500 ml-2">
                          /{child.slug} · Thứ tự: {child.sort_order}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleStartEdit(child)}
                        className="px-2.5 py-1 rounded bg-white border border-slate-200 text-navy hover:bg-primary hover:text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors"
                      >
                        <Edit3 className="w-3 h-3" />
                        <span>Sửa</span>
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleDelete(child)}
                        className="p-1.5 rounded bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 cursor-pointer"
                        title="Xóa danh mục con"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
