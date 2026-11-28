"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  FileDown,
  ImagePlus,
  Plus,
  RefreshCw,
  Save,
  Send,
  Trash2,
} from "lucide-react";
import {
  deletePostAction,
  savePostAction,
  type PostFileInput,
} from "@/app/admin/actions";
import { TiptapEditor } from "@/components/admin/tiptap-editor";
import { createClient } from "@/lib/supabase/client";
import { generateSlug } from "@/lib/utils/slug";
import type {
  Category,
  Post,
  PostFile,
  PostStatus,
  PostType,
  Tag,
} from "@/types/database";

interface PostEditorFormProps {
  categories: Category[];
  availableTags: Tag[];
  initialPost?: Post | null;
  initialFiles?: PostFile[];
  initialTagNames?: string[];
}

export function PostEditorForm({
  categories,
  availableTags,
  initialPost,
  initialFiles = [],
  initialTagNames = [],
}: PostEditorFormProps) {
  const router = useRouter();
  const isEditMode = Boolean(initialPost?.id);

  const [title, setTitle] = useState(initialPost?.title ?? "");
  const [slug, setSlug] = useState(initialPost?.slug ?? "");
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(isEditMode);
  const [type, setType] = useState<PostType>(initialPost?.type ?? "document");
  const [categoryId, setCategoryId] = useState<string>(
    initialPost?.category_id ?? (categories[0]?.id || "")
  );
  const [authorName, setAuthorName] = useState(initialPost?.author_name ?? "");
  const [coverUrl, setCoverUrl] = useState(initialPost?.cover_url ?? "");
  const [excerpt, setExcerpt] = useState(initialPost?.excerpt ?? "");
  const [content, setContent] = useState(initialPost?.content ?? "");
  const [selectedTags, setSelectedTags] = useState<string[]>(initialTagNames);
  const [customTagInput, setCustomTagInput] = useState("");

  const [files, setFiles] = useState<PostFileInput[]>(
    initialFiles.length > 0
      ? initialFiles.map((f) => ({
          id: f.id,
          label: f.label,
          url: f.url,
          sort_order: f.sort_order,
        }))
      : [{ label: "Tải Ebook PDF", url: "", sort_order: 1 }]
  );

  const [showPreview, setShowPreview] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (!slugManuallyEdited) {
      setSlug(generateSlug(val));
    }
  };

  const handleAddFileRow = () => {
    setFiles((prev) => [
      ...prev,
      {
        label: "",
        url: "",
        sort_order: prev.length + 1,
      },
    ]);
  };

  const handleRemoveFileRow = (index: number) => {
    setFiles((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleUpdateFileRow = (
    index: number,
    field: keyof PostFileInput,
    value: string | number
  ) => {
    setFiles((prev) =>
      prev.map((item, idx) =>
        idx === index ? { ...item, [field]: value } : item
      )
    );
  };

  const toggleTag = (tagName: string) => {
    setSelectedTags((prev) =>
      prev.includes(tagName)
        ? prev.filter((t) => t !== tagName)
        : [...prev, tagName]
    );
  };

  const handleAddCustomTag = () => {
    const rawParts = customTagInput
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (rawParts.length === 0) return;

    setSelectedTags((prev) => Array.from(new Set([...prev, ...rawParts])));
    setCustomTagInput("");
  };

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setErrorMsg(null);
    setUploadingCover(true);

    try {
      const supabase = createClient();
      const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
      const fileName = `${Date.now()}-${generateSlug(
        file.name.replace(/\.[^/.]+$/, "")
      )}.${ext}`;

      const { error: uploadError } = await supabase.storage
        .from("covers")
        .upload(fileName, file, {
          cacheControl: "3600",
          upsert: false,
        });

      if (uploadError) {
        setErrorMsg(`Không thể tải ảnh lên Storage: ${uploadError.message}`);
        return;
      }

      const { data: publicUrlData } = supabase.storage
        .from("covers")
        .getPublicUrl(fileName);

      if (publicUrlData?.publicUrl) {
        setCoverUrl(publicUrlData.publicUrl);
      }
    } catch {
      setErrorMsg("Lỗi khi tải ảnh bìa lên Supabase Storage.");
    } finally {
      setUploadingCover(false);
    }
  };

  const handleSave = async (targetStatus: PostStatus) => {
    setErrorMsg(null);
    setSuccessMsg(null);
    setSaving(true);

    try {
      const result = await savePostAction({
        id: initialPost?.id,
        title,
        slug: slug || generateSlug(title),
        type,
        status: targetStatus,
        category_id: categoryId || null,
        author_name: authorName,
        cover_url: coverUrl,
        excerpt,
        content,
        tags: selectedTags,
        files,
      });

      if (!result.success) {
        setErrorMsg(result.error || "Không thể lưu bài viết.");
        return;
      }

      const statusLabel =
        targetStatus === "published"
          ? "Đã đăng bài viết công khai!"
          : targetStatus === "hidden"
          ? "Đã lưu và ẩn bài viết!"
          : "Đã lưu bản nháp thành công!";

      setSuccessMsg(statusLabel);

      if (!isEditMode && result.postId) {
        router.push(`/admin/bai-viet/${result.postId}`);
      } else {
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!initialPost?.id) return;
    const confirmed = window.confirm(
      `Bạn có chắc chắn muốn xóa vĩnh viễn bài viết "${title}" không?`
    );
    if (!confirmed) return;

    setSaving(true);
    setErrorMsg(null);

    try {
      const res = await deletePostAction(initialPost.id);
      if (!res.success) {
        setErrorMsg(res.error || "Không thể xóa bài viết.");
        return;
      }
      router.push("/admin/bai-viet");
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Thanh điều hướng trên cùng */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/admin/bai-viet"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:text-navy"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Quay lại danh sách bài viết</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowPreview((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5 text-primary" />
            <span>{showPreview ? "Đóng xem trước" : "Xem trước"}</span>
          </button>

          {initialPost?.slug && (
            <Link
              href={`/bai-viet/${initialPost.slug}`}
              target="_blank"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-navy"
            >
              <span>Mở trang bài viết &rarr;</span>
            </Link>
          )}
        </div>
      </div>

      {errorMsg && (
        <div className="p-3.5 rounded-md bg-red-50 border border-red-200 text-xs text-red-700 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div className="p-3.5 rounded-md bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-start gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Khung Xem trước trực tiếp */}
      {showPreview && (
        <div className="bg-white rounded-lg border-2 border-primary/40 p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <span className="text-xs font-bold uppercase text-accent">
              Bản xem trước bài viết
            </span>
            <span className="text-xs text-slate-500">
              Slug: /bai-viet/{slug || generateSlug(title)}
            </span>
          </div>
          <h2 className="text-xl font-extrabold text-navy">
            {title || "(Chưa có tiêu đề)"}
          </h2>
          {excerpt && (
            <p className="text-sm text-slate-600 bg-banner/60 p-3 rounded-md">
              {excerpt}
            </p>
          )}
          {files.filter((f) => f.label && f.url).length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-bold uppercase text-accent">
                Các nút tải hiển thị:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {files
                  .filter((f) => f.label && f.url)
                  .map((f, idx) => (
                    <div
                      key={idx}
                      className="px-4 py-2.5 rounded-md bg-primary text-white text-xs font-semibold flex items-center justify-between"
                    >
                      <span>{f.label}</span>
                      <span className="text-[11px] opacity-80">Link ngoài</span>
                    </div>
                  ))}
              </div>
            </div>
          )}
          <div
            className="prose prose-slate max-w-none text-sm text-slate-700 pt-2 border-t border-slate-100"
            dangerouslySetInnerHTML={{ __html: content }}
          />
        </div>
      )}

      {/* Biểu mẫu chính */}
      <div className="glass-card p-6 sm:p-7 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          {/* Tiêu đề */}
          <div className="md:col-span-7">
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Tiêu đề bài viết <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => handleTitleChange(e.target.value)}
              placeholder="Ví dụ: Sổ tay Lập trình Next.js và TypeScript Thực chiến"
              className="w-full px-3.5 py-2 rounded-md border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-primary"
            />
          </div>

          {/* Slug (tự tạo, sửa được) */}
          <div className="md:col-span-5">
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-semibold text-slate-700">
                Đường dẫn tĩnh (Slug) <span className="text-red-500">*</span>
              </label>
              <button
                type="button"
                onClick={() => {
                  setSlug(generateSlug(title));
                  setSlugManuallyEdited(false);
                }}
                className="inline-flex items-center gap-1 text-[11px] text-primary hover:text-navy font-medium cursor-pointer"
              >
                <RefreshCw className="w-3 h-3" />
                <span>Tạo tự động</span>
              </button>
            </div>
            <input
              type="text"
              required
              value={slug}
              onChange={(e) => {
                setSlug(e.target.value);
                setSlugManuallyEdited(true);
              }}
              placeholder="so-tay-lap-trinh-nextjs"
              className="w-full px-3.5 py-2 rounded-md border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-primary"
            />
          </div>
        </div>

        {/* Loại bài, Danh mục, Tác giả / Nguồn */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Loại bài viết <span className="text-red-500">*</span>
            </label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as PostType)}
              className="w-full px-3 py-2 rounded-md border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-primary"
            >
              <option value="document">Tài liệu</option>
              <option value="course">Khóa học</option>
              <option value="knowledge">Kiến thức</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Danh mục
            </label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full px-3 py-2 rounded-md border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-primary"
            >
              <option value="">-- Chọn danh mục --</option>
              {categories
                .filter((c) => !c.parent_id)
                .map((parent) => {
                  const children = categories.filter(
                    (c) => c.parent_id === parent.id
                  );
                  return (
                    <optgroup key={parent.id} label={parent.name}>
                      <option value={parent.id}>{parent.name} (Chung)</option>
                      {children.map((child) => (
                        <option key={child.id} value={child.id}>
                          &nbsp;&nbsp;↳ {child.name}
                        </option>
                      ))}
                    </optgroup>
                  );
                })}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Tác giả hoặc Nguồn
            </label>
            <input
              type="text"
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
              placeholder="Ví dụ: Nguyễn Minh Quân / Sưu tầm"
              className="w-full px-3.5 py-2 rounded-md border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-primary"
            />
          </div>
        </div>

        {/* Ảnh bìa (Upload lên Supabase Storage hoặc nhập URL) */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
          <div className="md:col-span-9 space-y-2">
            <label className="block text-xs font-semibold text-slate-700">
              Ảnh bìa (Dán link ảnh hoặc Tải ảnh lên Supabase Storage)
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="url"
                value={coverUrl}
                onChange={(e) => setCoverUrl(e.target.value)}
                placeholder="https://..."
                className="flex-1 px-3.5 py-2 rounded-md border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-primary"
              />
              <label className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-md bg-banner text-navy hover:bg-slate-200 text-xs font-semibold cursor-pointer shrink-0 transition-colors">
                <ImagePlus className="w-4 h-4" />
                <span>
                  {uploadingCover ? "Đang tải lên..." : "Tải ảnh từ máy"}
                </span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={handleCoverUpload}
                  disabled={uploadingCover}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          <div className="md:col-span-3">
            {coverUrl ? (
              <div className="aspect-[4/3] rounded-md overflow-hidden border border-slate-200 bg-banner">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={coverUrl}
                  alt="Xem trước ảnh bìa"
                  className="w-full h-full object-cover"
                />
              </div>
            ) : (
              <div className="aspect-[4/3] rounded-md border border-dashed border-slate-300 bg-slate-50 flex items-center justify-center text-xs text-slate-400">
                Chưa có ảnh bìa
              </div>
            )}
          </div>
        </div>

        {/* Thẻ (Tags) */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Thẻ bài viết (Tags)
          </label>
          <div className="flex flex-wrap gap-1.5 mb-2">
            {availableTags.map((tag) => {
              const active = selectedTags.includes(tag.name);
              return (
                <button
                  key={tag.id}
                  type="button"
                  onClick={() => toggleTag(tag.name)}
                  className={`px-2.5 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? "bg-primary text-white"
                      : "bg-banner text-navy hover:bg-slate-200"
                  }`}
                >
                  #{tag.name}
                </button>
              );
            })}
            {selectedTags
              .filter((t) => !availableTags.some((at) => at.name === t))
              .map((customTag) => (
                <button
                  key={customTag}
                  type="button"
                  onClick={() => toggleTag(customTag)}
                  className="px-2.5 py-1 rounded-full text-xs font-medium bg-primary text-white cursor-pointer"
                >
                  #{customTag} &times;
                </button>
              ))}
          </div>

          <div className="flex gap-2 max-w-md">
            <input
              type="text"
              value={customTagInput}
              onChange={(e) => setCustomTagInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleAddCustomTag();
                }
              }}
              placeholder="Thêm thẻ mới (cách nhau bằng dấu phẩy)..."
              className="flex-1 px-3 py-1.5 rounded-md border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-primary"
            />
            <button
              type="button"
              onClick={handleAddCustomTag}
              className="px-3 py-1.5 rounded-md bg-banner text-navy hover:bg-slate-200 text-xs font-semibold cursor-pointer"
            >
              Thêm thẻ
            </button>
          </div>
        </div>

        {/* Mô tả ngắn */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Mô tả ngắn (Excerpt)
          </label>
          <textarea
            rows={2}
            value={excerpt}
            onChange={(e) => setExcerpt(e.target.value)}
            placeholder="Tóm tắt ngắn gọn nội dung tài liệu hoặc khóa học (1 - 2 câu)..."
            className="w-full px-3.5 py-2 rounded-md border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-primary"
          />
        </div>

        {/* Danh sách nhiều link tải (post_files) */}
        <div className="p-4 rounded-lg bg-banner/50 border border-slate-200 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-extrabold text-navy uppercase tracking-wide">
              <FileDown className="w-4 h-4 text-accent" />
              <span>Danh sách Link tải tài liệu (Google Drive / Link ngoài)</span>
            </div>
            <button
              type="button"
              onClick={handleAddFileRow}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-primary hover:bg-primary-hover text-white text-xs font-semibold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Thêm link tải</span>
            </button>
          </div>

          <div className="space-y-2.5">
            {files.map((fileItem, index) => (
              <div
                key={index}
                className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center bg-white p-2.5 rounded-md border border-slate-200"
              >
                <div className="sm:col-span-4">
                  <input
                    type="text"
                    value={fileItem.label}
                    onChange={(e) =>
                      handleUpdateFileRow(index, "label", e.target.value)
                    }
                    placeholder="Nhãn nút (VD: Tải Ebook PDF)"
                    className="w-full px-3 py-1.5 rounded border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-primary"
                  />
                </div>
                <div className="sm:col-span-6">
                  <input
                    type="url"
                    value={fileItem.url}
                    onChange={(e) =>
                      handleUpdateFileRow(index, "url", e.target.value)
                    }
                    placeholder="https://drive.google.com/..."
                    className="w-full px-3 py-1.5 rounded border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-primary"
                  />
                </div>
                <div className="sm:col-span-1">
                  <input
                    type="number"
                    value={fileItem.sort_order}
                    onChange={(e) =>
                      handleUpdateFileRow(
                        index,
                        "sort_order",
                        Number.parseInt(e.target.value || "1", 10)
                      )
                    }
                    title="Thứ tự hiển thị"
                    className="w-full px-2 py-1.5 rounded border border-slate-300 text-xs text-center text-slate-900 focus:outline-none focus:border-primary"
                  />
                </div>
                <div className="sm:col-span-1 flex justify-end">
                  <button
                    type="button"
                    onClick={() => handleRemoveFileRow(index)}
                    className="p-1.5 text-slate-400 hover:text-red-600 transition-colors cursor-pointer"
                    title="Xóa dòng link này"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Nội dung chi tiết (Trình soạn thảo Tiptap) */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Nội dung chi tiết bài viết (Trình soạn thảo Tiptap)
          </label>
          <TiptapEditor value={content} onChange={setContent} />
        </div>

        {/* Cụm nút Lưu nháp / Đăng / Ẩn / Xóa */}
        <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSave("published")}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-md bg-primary hover:bg-primary-hover text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer disabled:opacity-50 shadow-2xs"
            >
              <Send className="w-4 h-4" />
              <span>{saving ? "Đang xử lý..." : "Đăng bài"}</span>
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={() => handleSave("draft")}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-md bg-banner text-navy hover:bg-slate-200 text-xs sm:text-sm font-semibold transition-colors cursor-pointer disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>Lưu nháp</span>
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={() => handleSave("hidden")}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs sm:text-sm font-semibold transition-colors cursor-pointer disabled:opacity-50"
            >
              <EyeOff className="w-4 h-4" />
              <span>Ẩn bài</span>
            </button>
          </div>

          {isEditMode && (
            <button
              type="button"
              disabled={saving}
              onClick={handleDelete}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-md bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs sm:text-sm font-semibold transition-colors cursor-pointer disabled:opacity-50"
            >
              <Trash2 className="w-4 h-4" />
              <span>Xóa bài viết</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
