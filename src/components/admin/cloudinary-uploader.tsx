"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ImagePlus,
  Loader2,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export interface UploadedImageItem {
  cloudinary_public_id: string;
  url: string;
  alt_text: string;
  sort_order: number;
}

interface CloudinaryUploaderProps {
  images: UploadedImageItem[];
  onChange: (images: UploadedImageItem[]) => void;
  defaultAlt?: string;
}

export function CloudinaryUploader({
  images,
  onChange,
  defaultAlt = "Hanna's Place fabric",
}: CloudinaryUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);

  async function uploadFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    setUploading(true);

    try {
      const signRes = await fetch("/api/cloudinary/sign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });

      const sig = (await signRes.json()) as {
        timestamp?: number;
        signature?: string;
        cloudName?: string;
        apiKey?: string;
        folder?: string;
        error?: string;
      };

      if (!signRes.ok || !sig.signature || !sig.cloudName || !sig.apiKey) {
        toast.error(
          sig.error ||
            "Cloudinary credentials are not configured. Set CLOUDINARY_* vars in .env.local."
        );
        return;
      }

      const uploaded: UploadedImageItem[] = [];
      for (const file of Array.from(files)) {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("api_key", sig.apiKey);
        formData.append("timestamp", String(sig.timestamp));
        formData.append("signature", sig.signature);
        if (sig.folder) formData.append("folder", sig.folder);

        const cloudRes = await fetch(
          `https://api.cloudinary.com/v1_1/${sig.cloudName}/image/upload`,
          { method: "POST", body: formData }
        );

        const data = (await cloudRes.json()) as {
          secure_url?: string;
          public_id?: string;
          error?: { message?: string };
        };

        if (!cloudRes.ok || !data.secure_url || !data.public_id) {
          throw new Error(data.error?.message || `Failed to upload ${file.name}`);
        }

        uploaded.push({
          cloudinary_public_id: data.public_id,
          url: data.secure_url,
          alt_text: defaultAlt,
          sort_order: images.length + uploaded.length,
        });
      }

      onChange([...images, ...uploaded]);
      toast.success(`Uploaded ${uploaded.length} image(s) to Cloudinary.`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  async function handleRemove(idx: number) {
    const target = images[idx];
    if (!target) return;
    if (!target.cloudinary_public_id.startsWith("demo/")) {
      await fetch("/api/cloudinary/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ publicId: target.cloudinary_public_id }),
      }).catch(() => {});
    }
    const next = images
      .filter((_, i) => i !== idx)
      .map((img, i) => ({ ...img, sort_order: i }));
    onChange(next);
  }

  function moveImage(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= images.length) return;
    const copy = [...images];
    const [moved] = copy.splice(idx, 1);
    if (!moved) return;
    copy.splice(target, 0, moved);
    onChange(copy.map((img, i) => ({ ...img, sort_order: i })));
  }

  return (
    <div className="space-y-4">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          uploadFiles(e.dataTransfer.files);
        }}
        onClick={() => inputRef.current?.click()}
        className={`rounded-xl border-2 border-dashed p-5 sm:p-8 text-center transition-colors cursor-pointer ${
          dragging
            ? "border-[#B45309] bg-[#FAF8F5]"
            : "border-[#DFD6C9] bg-[#FAF8F5]/50 hover:border-[#B45309]"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => uploadFiles(e.target.files)}
        />
        <div className="flex flex-col items-center gap-2">
          {uploading ? (
            <Loader2 className="h-8 w-8 animate-spin text-[#B45309]" />
          ) : (
            <UploadCloud className="h-8 w-8 text-[#B45309]" />
          )}
          <p className="text-sm font-semibold text-[#1C1917]">
            {uploading
              ? "Uploading high-res fabric photography to Cloudinary..."
              : "Drag & drop fabric images here, or click to browse"}
          </p>
          <p className="text-xs text-[#57534E]">
            Signed server-side Cloudinary upload · Automatic WebP/AVIF &amp;
            responsive zoom delivery
          </p>
        </div>
      </div>

      {images.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {images.map((img, idx) => (
            <div
              key={`${img.cloudinary_public_id}-${idx}`}
              className="rounded-xl border border-[#E7E0D6] bg-white overflow-hidden"
            >
              <div className="relative aspect-square bg-[#F3EDE4]">
                <Image
                  src={img.url}
                  alt={img.alt_text || "Fabric preview"}
                  fill
                  className="object-cover"
                  sizes="180px"
                />
                {idx === 0 && (
                  <span className="absolute left-2 top-2 rounded bg-[#1C1917]/85 px-2 py-0.5 text-[10px] font-semibold text-white">
                    Primary
                  </span>
                )}
              </div>
              <div className="flex items-center justify-between p-2 bg-white">
                <div className="flex gap-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    disabled={idx === 0}
                    onClick={() => moveImage(idx, -1)}
                    aria-label="Move left"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    disabled={idx === images.length - 1}
                    onClick={() => moveImage(idx, 1)}
                    aria-label="Move right"
                  >
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 text-[#B91C1C]"
                  onClick={() => handleRemove(idx)}
                  aria-label="Delete image"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {images.length === 0 && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() =>
            onChange([
              {
                cloudinary_public_id: "demo/ankara-royal",
                url: "/images/fabrics/ankara-royal.svg",
                alt_text: defaultAlt,
                sort_order: 0,
              },
            ])
          }
        >
          <ImagePlus className="h-3.5 w-3.5" />
          Use Sample Textile Swatch (when Cloudinary isn&apos;t set yet)
        </Button>
      )}
    </div>
  );
}
