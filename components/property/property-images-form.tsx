"use client";

import { useEffect, useRef, useState } from "react";

import type {
  PropertyImageResponse,
  PropertyResponse,
} from "@/types/property";
import { deletePropertyImage, getPropertyImages, setPrimaryPropertyImage, uploadPropertyImage } from "@/services/property.api";
import Image from "next/image";
import { AlertDialog } from "@/components/ui/alert-dialog";

interface PropertyImagesFormProps {
  property: PropertyResponse;
  onSaved: (updatedProperty: PropertyResponse) => void;
}

const MAX_IMAGES = 4;
const MAX_FILE_SIZE = 5 * 1024 * 1024;

const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

export default function PropertyImagesForm({
  property,
  onSaved,
}: PropertyImagesFormProps) {
  const [images, setImages] = useState<PropertyImageResponse[]>(
    property.images ?? []
  );
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [busyImageId, setBusyImageId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function refreshImages() {
    const updatedImages = await getPropertyImages(property.id);

    setImages(updatedImages);
    onSaved({
      ...property,
      images: updatedImages,
    });
  }

  useEffect(() => {
    let active = true;

    async function loadImages() {
      setIsLoading(true);
      setError("");

      try {
        const result = await getPropertyImages(property.id);

        if (active) {
          setImages(result);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Failed to load property images."
          );
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    loadImages();

    return () => {
      active = false;
    };
  }, [property.id]);

  async function handleFileSelection(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const selectedFiles = Array.from(event.target.files ?? []);

    // Allow selecting the same file again later.
    event.target.value = "";

    if (selectedFiles.length === 0) return;

    setError("");
    setSuccess("");

    const remainingSlots = MAX_IMAGES - images.length;

    if (remainingSlots <= 0) {
      setError("You can upload a maximum of 4 images per property.");
      return;
    }

    if (selectedFiles.length > remainingSlots) {
      setError(
        `You can upload only ${remainingSlots} more image(s).`
      );
      return;
    }

    for (const file of selectedFiles) {
      if (!ALLOWED_TYPES.includes(file.type)) {
        setError(
          `${file.name}: Only JPEG, PNG and WebP images are allowed.`
        );
        return;
      }

      if (file.size > MAX_FILE_SIZE) {
        setError(`${file.name}: Image size cannot exceed 5 MB.`);
        return;
      }
    }

    setIsUploading(true);

    try {
      for (const file of selectedFiles) {
        await uploadPropertyImage(property.id, file);
      }

      await refreshImages();
      setSuccess("Images uploaded successfully.");
    } catch (err) {
      // Refresh in case earlier files in a multi-file upload succeeded.
      try {
        await refreshImages();
      } catch {
        // Preserve the original upload error.
      }

      setError(
        err instanceof Error
          ? err.message
          : "Failed to upload image."
      );
    } finally {
      setIsUploading(false);
    }
  }

  async function handleSetPrimary(imageId: string) {
    setBusyImageId(imageId);
    setError("");
    setSuccess("");

    try {
      await setPrimaryPropertyImage(property.id, imageId);
      await refreshImages();
      setSuccess("Primary image updated successfully.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to update primary image."
      );
    } finally {
      setBusyImageId(null);
    }
  }

  const [pendingDeleteImageId, setPendingDeleteImageId] = useState<string | null>(null);

  function handleDelete(imageId: string) {
    setPendingDeleteImageId(imageId);
  }

  async function confirmDeleteImage() {
    if (!pendingDeleteImageId) return;
    const imageId = pendingDeleteImageId;

    setBusyImageId(imageId);
    setError("");
    setSuccess("");

    try {
      await deletePropertyImage(property.id, imageId);
      await refreshImages();
      setSuccess("Image deleted successfully.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to delete image."
      );
    } finally {
      setPendingDeleteImageId(null);
      setBusyImageId(null);
    }
  }

  const remainingSlots = MAX_IMAGES - images.length;

  return (
    <div className="space-y-6">
      {/* Upload area */}
      <div className="rounded-xl border border-dashed border-input p-6 text-center">
        <div className="mx-auto flex max-w-md flex-col items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="3" y="3" width="18" height="18" rx="2" />
              <circle cx="8.5" cy="8.5" r="1.5" />
              <path d="m21 15-5-5L5 21" />
            </svg>
          </div>

          <div>
            <p className="text-sm font-semibold text-foreground">
              Upload property images
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              JPEG, PNG or WebP · Maximum 5 MB per image
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {images.length} of {MAX_IMAGES} images uploaded
            </p>
          </div>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading || remainingSlots <= 0}
            className="rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isUploading ? "Uploading..." : "Choose Images"}
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            onChange={handleFileSelection}
            className="hidden"
          />

          {isUploading && (
            <p className="text-xs text-muted-foreground">
              Please wait while your images are uploaded...
            </p>
          )}
        </div>
      </div>

      {/* Image count */}
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-foreground">
          Uploaded Images
        </h3>
        <span className="text-xs text-muted-foreground">
          {images.length}/{MAX_IMAGES}
        </span>
      </div>

      {/* Image grid */}
      {isLoading ? (
        <p className="text-sm text-muted-foreground">
          Loading images...
        </p>
      ) : images.length === 0 ? (
        <div className="rounded-xl border border-input p-8 text-center">
          <p className="text-sm text-muted-foreground">
            No images uploaded yet.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {images.map((image) => {
            const isBusy = busyImageId === image.id;

            return (
              <div
                key={image.id}
                className="overflow-hidden rounded-xl border border-border bg-card"
              >
                <div className="relative aspect-4/3 bg-muted">
                  <Image
                    src={image.imageUrl}
                    alt={`Property image ${image.displayOrder}`}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover"
                  />

                  {image.isPrimary && (
                    <span className="absolute left-3 top-3 rounded-full bg-primary px-3 py-1 text-xs font-medium text-primary-foreground">
                      Primary Image
                    </span>
                  )}
                </div>

                <div className="space-y-3 p-3">
                  <p className="text-xs text-muted-foreground">
                    Image {image.displayOrder}
                  </p>

                  <div className="flex gap-2">
                    {!image.isPrimary && (
                      <button
                        type="button"
                        onClick={() => handleSetPrimary(image.id)}
                        disabled={isBusy || isUploading}
                        className="flex-1 rounded-lg border border-input px-3 py-2 text-xs font-medium text-foreground transition hover:bg-surface-muted disabled:opacity-50"
                      >
                        {isBusy ? "Please wait..." : "Set Primary"}
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => handleDelete(image.id)}
                      disabled={isBusy || isUploading}
                      className="rounded-lg border border-destructive/30 px-3 py-2 text-xs font-medium text-destructive transition hover:bg-destructive/10 disabled:opacity-50"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {error && (
        <p className="text-sm text-destructive">{error}</p>
      )}

      {success && (
        <p className="text-sm text-success">{success}</p>
      )}

      <AlertDialog
        open={pendingDeleteImageId !== null}
        title="Delete Image"
        description="Are you sure you want to delete this image? This action cannot be undone."
        confirmLabel="Delete"
        loading={pendingDeleteImageId !== null && busyImageId === pendingDeleteImageId}
        onConfirm={confirmDeleteImage}
        onClose={() => setPendingDeleteImageId(null)}
      />
    </div>
  );
}
