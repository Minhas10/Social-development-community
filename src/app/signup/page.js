"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Camera, Upload, User, UserPlus, X } from "lucide-react";
import Section from "@/app/components/ui/section";
import Button from "@/app/components/ui/button";
import GoogleSignInButton from "@/app/components/GoogleSignInButton";
import { useAuth } from "@/app/context/AuthContext";

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
const AVATAR_SIZE = 128;

function isValidHttpUrl(value) {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

/**
 * Resize and center-crop an uploaded image into a compact JPEG data URL
 * so it stays well within session cookie cache limits.
 */
function compressAvatarFile(file) {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith("image/")) {
      reject(new Error("Please choose a valid image file (PNG, JPG, or WebP)."));
      return;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      reject(new Error("Image must be smaller than 5 MB."));
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = AVATAR_SIZE;
        canvas.height = AVATAR_SIZE;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Unable to process image in this browser."));
          return;
        }

        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, AVATAR_SIZE, AVATAR_SIZE);

        resolve(canvas.toDataURL("image/jpeg", 0.75));
      } catch {
        reject(new Error("Unable to process the selected image."));
      } finally {
        URL.revokeObjectURL(objectUrl);
      }
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Could not load the selected image file."));
    };

    img.src = objectUrl;
  });
}

export default function SignupPage() {
  const router = useRouter();
  const { user, loading, signUp } = useAuth();
  const fileInputRef = useRef(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [uploadedImage, setUploadedImage] = useState(null);
  const [failedPreviewUrl, setFailedPreviewUrl] = useState("");
  const [imageError, setImageError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!loading && user) {
      router.replace("/events");
    }
  }, [loading, user, router]);

  const trimmedUrl = imageUrl.trim();
  const hasValidUrl = isValidHttpUrl(trimmedUrl);
  const previewSrc = uploadedImage
    ? uploadedImage.dataUrl
    : hasValidUrl && failedPreviewUrl !== trimmedUrl
      ? trimmedUrl
      : "";

  async function handleFileChange(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setImageError("");
    try {
      const dataUrl = await compressAvatarFile(file);
      setUploadedImage({ dataUrl, fileName: file.name });
      setImageUrl("");
      setFailedPreviewUrl("");
    } catch (err) {
      setImageError(err?.message ?? "Unable to process image.");
    }
  }

  function handleClearImage() {
    setUploadedImage(null);
    setImageUrl("");
    setFailedPreviewUrl("");
    setImageError("");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (submitting) return;
    setError("");
    setImageError("");

    if (!uploadedImage && trimmedUrl && !hasValidUrl) {
      setImageError("Please enter a valid URL starting with http:// or https://.");
      return;
    }

    const finalImage = uploadedImage ? uploadedImage.dataUrl : trimmedUrl;

    setSubmitting(true);
    try {
      await signUp({
        name: name.trim(),
        email: email.trim(),
        password,
        image: finalImage,
      });
      router.push("/events");
    } catch (err) {
      setError(err?.message ?? "Unable to sign up.");
      setSubmitting(false);
    }
  }

  return (
    <Section className="relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 -right-16 h-72 w-72 rounded-full bg-[var(--color-primary)]/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-24 -left-24 h-64 w-64 rounded-full bg-[var(--color-accent)]/15 blur-3xl"
      />

      <div className="relative z-10 mx-auto max-w-md rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-[0_14px_36px_-18px_rgba(43,35,32,0.22)] sm:p-8">
        <div className="mb-6 space-y-2 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[var(--color-primary)]/12 text-[var(--color-primary)]">
            <UserPlus className="h-5 w-5" />
          </span>
          <h1 className="font-heading text-3xl font-bold tracking-tight text-[var(--color-text)]">
            Join Kallyan
          </h1>
          <p className="text-sm text-[var(--color-text-muted)]">
            Create an account to organize community initiatives or volunteer
            near you.
          </p>
        </div>

        {error ? (
          <div
            role="alert"
            className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300"
          >
            {error}
          </div>
        ) : null}

        <GoogleSignInButton
          label="Sign up with Google"
          callbackURL="/events"
          onError={setError}
          disabled={submitting}
        />

        <div className="my-6 flex items-center gap-3">
          <span className="h-px flex-1 border-t border-dashed border-[var(--color-border)]" />
          <span className="text-xs font-medium uppercase tracking-wider text-[var(--color-text-muted)]">
            or with email
          </span>
          <span className="h-px flex-1 border-t border-dashed border-[var(--color-border)]" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Profile Picture Section */}
          <div className="rounded-xl border border-dashed border-[var(--color-border)] bg-[var(--color-bg)]/60 p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm font-medium text-[var(--color-text)]">
                Profile Picture{" "}
                <span className="text-xs font-normal text-[var(--color-text-muted)]">
                  (optional)
                </span>
              </span>
              {uploadedImage || trimmedUrl ? (
                <button
                  type="button"
                  onClick={handleClearImage}
                  className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-[var(--color-text-muted)] transition-colors hover:text-[var(--color-primary)]"
                >
                  <X className="h-3.5 w-3.5" />
                  Remove
                </button>
              ) : null}
            </div>

            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                aria-label="Choose profile picture"
                className="group relative flex h-16 w-16 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-full border-2 border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-muted)] transition-colors hover:border-[var(--color-primary)]"
              >
                {previewSrc ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={previewSrc}
                    alt="Profile picture preview"
                    onError={() => {
                      if (!uploadedImage && trimmedUrl) {
                        setFailedPreviewUrl(trimmedUrl);
                      }
                    }}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <User className="h-7 w-7 text-[var(--color-text-muted)]/70" />
                )}
                <span className="absolute inset-0 flex items-center justify-center bg-black/40 text-white opacity-0 transition-opacity group-hover:opacity-100">
                  <Camera className="h-4 w-4" />
                </span>
              </button>

              <div className="min-w-0 flex-1 space-y-2">
                <input
                  ref={fileInputRef}
                  id="profile-image-file"
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1.5 text-xs font-medium text-[var(--color-text)] transition-colors hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
                >
                  <Upload className="h-3.5 w-3.5" />
                  {uploadedImage ? "Change photo" : "Upload photo"}
                </button>
                <p className="truncate text-xs text-[var(--color-text-muted)]">
                  {uploadedImage
                    ? `Selected: ${uploadedImage.fileName}`
                    : "Upload an image or paste a photo URL below."}
                </p>
              </div>
            </div>

            <div className="mt-3">
              <label htmlFor="profile-image-url" className="sr-only">
                Profile Picture URL
              </label>
              <input
                id="profile-image-url"
                type="url"
                placeholder="https://example.com/avatar.jpg"
                value={imageUrl}
                onChange={(e) => {
                  setImageUrl(e.target.value);
                  setUploadedImage(null);
                  setImageError("");
                }}
                className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-2 text-xs text-[var(--color-text)] placeholder:text-[var(--color-text-muted)]/60 focus:border-[var(--color-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20"
              />
            </div>

            {imageError ? (
              <p className="mt-2 text-xs font-medium text-[var(--color-primary)]">
                {imageError}
              </p>
            ) : !uploadedImage &&
              hasValidUrl &&
              failedPreviewUrl === trimmedUrl ? (
              <p className="mt-2 text-xs font-medium text-[var(--color-primary)]">
                Could not preview that URL. Check the link or upload a file
                instead.
              </p>
            ) : null}
          </div>

          <div>
            <label
              className="mb-1.5 block text-sm font-medium text-[var(--color-text)]"
              htmlFor="name"
            >
              Full Name
            </label>
            <input
              id="name"
              type="text"
              autoComplete="name"
              required
              placeholder="Your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3.5 py-2.5 text-sm text-[var(--color-text)] placeholder:text-[var(--color-text-muted)]/60 focus:border-[var(--color-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20"
            />
          </div>

          <div>
            <label
              className="mb-1.5 block text-sm font-medium text-[var(--color-text)]"
              htmlFor="email"
            >
              Email
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              required
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3.5 py-2.5 text-sm text-[var(--color-text)] placeholder:text-[var(--color-text-muted)]/60 focus:border-[var(--color-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20"
            />
          </div>

          <div>
            <label
              className="mb-1.5 block text-sm font-medium text-[var(--color-text)]"
              htmlFor="password"
            >
              Password
            </label>
            <input
              id="password"
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              placeholder="At least 8 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3.5 py-2.5 text-sm text-[var(--color-text)] placeholder:text-[var(--color-text-muted)]/60 focus:border-[var(--color-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20"
            />
          </div>

          <Button
            type="submit"
            variant="primary"
            size="md"
            disabled={submitting}
            className="mt-2 w-full"
          >
            {submitting ? "Creating account..." : "Create Account"}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-[var(--color-text-muted)]">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-semibold text-[var(--color-primary)] underline-offset-4 hover:underline"
          >
            Login
          </Link>
        </p>
      </div>
    </Section>
  );
}
