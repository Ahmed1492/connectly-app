"use client";
import { useUser } from "@clerk/nextjs";
import Image from "next/image";
import React, { useState, useRef } from "react";
import AddPostButton from "@/components/feed/AddPostButton";
import { addPost } from "@/lib/actions";
import Loading from "@/components/Loading";
import PostSkeleton from "@/components/feed/PostSkeleton";
import Icon from "@/components/Icon";

const EMOJIS = ["😀","😂","❤️","👍","🔥","😍","🎉","😢","😮","🙏","✨","💯"];
const MAX_SIZE_MB = 5;
const MAX_SIZE_BYTES = MAX_SIZE_MB * 1024 * 1024;

export default function AddPost({ onPostAdded }) {
  const { user, isLoaded } = useUser();
  const [desc, setDesc] = useState("");
  const [img, setImg] = useState(null);
  const [imgPreview, setImgPreview] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [showEmojis, setShowEmojis] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [imgError, setImgError] = useState(null);
  const [isPosting, setIsPosting] = useState(false);
  const fileRef = useRef(null);

  if (!isLoaded) return <Loading />;

  const uploadToCloudinary = async (file) => {
    if (!file) return;

    // Type check
    if (!file.type.startsWith("image/")) {
      setImgError("Only image files are supported (PNG, JPG, GIF, WebP).");
      return;
    }

    // Size check
    if (file.size > MAX_SIZE_BYTES) {
      setImgError(
        `Image is too large (${(file.size / 1024 / 1024).toFixed(1)} MB). Please choose an image under ${MAX_SIZE_MB} MB.`
      );
      return;
    }

    setImgError(null);
    const localUrl = URL.createObjectURL(file);
    setImgPreview(localUrl);
    setIsUploading(true);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", "social");

    try {
      const res = await fetch(
        `https://api.cloudinary.com/v1_1/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload`,
        { method: "POST", body: formData }
      );
      const data = await res.json();
      if (data.secure_url) {
        setImg(data.secure_url);
      } else {
        throw new Error("Upload failed");
      }
    } catch (err) {
      console.error(err);
      setImgPreview(null);
      setImgError("Failed to upload image. Please try again.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleFileChange = (e) => uploadToCloudinary(e.target.files[0]);

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    uploadToCloudinary(e.dataTransfer.files[0]);
  };

  const removeImage = () => {
    setImg(null);
    setImgPreview(null);
    setImgError(null);
    if (fileRef.current) fileRef.current.value = "";
  };

  const handleSubmit = async (formData) => {
    setIsPosting(true);
    try {
      await addPost(formData, img || "");
      setImg(null);
      setImgPreview(null);
      setDesc("");
      setImgError(null);
      onPostAdded?.();
    } finally {
      setIsPosting(false);
    }
  };

  // Show skeleton while waiting for feed to refresh
  if (isPosting) {
    return (
      <div className="flex flex-col gap-4">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 opacity-50 pointer-events-none">
          <p className="text-sm text-gray-400 text-center">Publishing your post...</p>
        </div>
        <PostSkeleton />
      </div>
    );
  }

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      className={`bg-white rounded-2xl border p-4 animate-fade-in transition-colors ${
        isDragging ? "border-blue-400 bg-blue-50" : "border-gray-200"
      }`}
    >
      <div className="flex gap-3 items-start">
        <Image
          src={user?.imageUrl || "/noAvatar.png"}
          alt=""
          className="w-10 h-10 rounded-full object-cover ring-2 ring-blue-100 flex-shrink-0"
          width={40}
          height={40}
        />
        <div className="flex-1 min-w-0">
          <form action={handleSubmit} className="flex flex-col gap-3">
            {/* Textarea */}
            <div className="relative">
              <textarea
                className="w-full p-3 pr-10 rounded-xl outline-none bg-gray-50 border border-gray-200 focus:border-blue-400 focus:bg-white transition-all duration-200 resize-none text-sm text-gray-700 placeholder-gray-400 min-h-[52px]"
                placeholder={isDragging ? "Drop your image to attach it" : "What's on your mind?"}
                name="desc"
                value={desc}
                onChange={(e) => setDesc(e.target.value)}
              />
              <div className="absolute bottom-3 right-3">
                <button
                  type="button"
                  onClick={() => setShowEmojis(!showEmojis)}
                  className="text-gray-400 hover:text-amber-500 hover:scale-110 transition-all duration-200"
                  aria-label="Add emoji"
                >
                  <Icon name="smile" size={20} />
                </button>
                {showEmojis && (
                  <div className="absolute bottom-8 right-0 bg-white border border-gray-100 rounded-2xl shadow-xl p-3 flex flex-wrap gap-1.5 w-52 z-50 animate-scale-in">
                    {EMOJIS.map((emoji) => (
                      <button
                        key={emoji}
                        type="button"
                        onClick={() => { setDesc((d) => d + emoji); setShowEmojis(false); }}
                        className="text-xl hover:scale-125 transition-transform duration-150 p-1 rounded-lg hover:bg-gray-50"
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Image error banner */}
            {imgError && (
              <div className="flex items-start gap-2.5 bg-red-50 border border-red-200 rounded-xl px-4 py-3 animate-scale-in">
                <svg className="flex-shrink-0 mt-0.5" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
                </svg>
                <p className="text-sm text-red-600 font-medium flex-1">{imgError}</p>
                <button type="button" onClick={() => setImgError(null)} className="text-red-400 hover:text-red-600 transition-colors">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                  </svg>
                </button>
              </div>
            )}

            {/* Image area */}
            {imgPreview ? (
              <div className="relative rounded-2xl overflow-hidden border border-gray-200 animate-scale-in group">
                <Image
                  src={imgPreview}
                  alt="preview"
                  width={600}
                  height={400}
                  className="w-full max-h-72 object-cover"
                />
                {isUploading && (
                  <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center gap-2">
                    <div className="w-10 h-10 border-4 border-white border-t-transparent rounded-full animate-spin" />
                    <span className="text-white text-sm font-semibold">Uploading...</span>
                  </div>
                )}
                {!isUploading && (
                  <div className="absolute top-2 left-2 bg-green-500 text-white text-xs font-semibold px-2.5 py-1 rounded-full flex items-center gap-1">
                    <span>✓</span> Ready
                  </div>
                )}
                <button
                  type="button"
                  onClick={removeImage}
                  className="absolute top-2 right-2 w-7 h-7 bg-black/60 hover:bg-red-500 text-white rounded-full flex items-center justify-center text-sm font-bold transition-all duration-200 hover:scale-110"
                >
                  ×
                </button>
              </div>
            ) : null}

            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileChange}
            />

            {/* Bottom bar */}
            <div className="flex items-center justify-between gap-2 pt-1 border-t border-gray-100">
              <div className="flex items-center gap-1 min-w-0">
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  title={`PNG, JPG, GIF or WebP · max ${MAX_SIZE_MB} MB`}
                  aria-label="Photo"
                  className="flex items-center gap-1.5 px-2 sm:px-3 py-1.5 rounded-xl text-xs font-medium text-gray-500 hover:bg-blue-50 hover:text-blue-600 transition-all duration-200"
                >
                  <Icon name="image" size={18} className="text-emerald-500" />
                  <span className="hidden sm:inline">Photo</span>
                </button>
                {[
                  { icon: "videos", color: "text-rose-500", label: "Video" },
                  { icon: "poll", color: "text-amber-500", label: "Poll" },
                  { icon: "events", color: "text-violet-500", label: "Event" },
                ].map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    aria-label={item.label}
                    className="flex items-center gap-1.5 px-2 sm:px-3 py-1.5 rounded-xl text-xs font-medium text-gray-500 hover:bg-blue-50 hover:text-blue-600 transition-all duration-200 hover:scale-105"
                  >
                    <Icon name={item.icon} size={18} className={item.color} />
                    <span className="hidden sm:inline">{item.label}</span>
                  </button>
                ))}
              </div>
              <AddPostButton disabled={isUploading} />
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
