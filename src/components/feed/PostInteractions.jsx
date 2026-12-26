"use client";

import { switchLike } from "@/lib/actions";
import { useAuth } from "@clerk/nextjs";
import { useEffect, useOptimistic, useRef, useState } from "react";

export default function PostInteractions({ postId, userId: serverUserId, likes, commentNumber, onCommentClick }) {
  // Prefer the user id from the server: Clerk's useAuth() is still empty on the first render.
  const { userId: clientUserId } = useAuth();
  const userId = serverUserId ?? clientUserId;
  const [likeState, setLikeState] = useState({
    likeCount: likes.length,
    isLiked: userId ? likes.includes(userId) : false,
  });
  const userResolved = useRef(!!userId);
  useEffect(() => {
    if (userResolved.current || !userId) return;
    userResolved.current = true;
    setLikeState((s) => ({ ...s, isLiked: likes.includes(userId) }));
  }, [userId, likes]);

  const [shareMsg, setShareMsg] = useState("");
  const share = async () => {
    const url = `${window.location.origin}/post/${postId}`;
    // Copy the link first; use the system share sheet only where copying
    // isn't possible (e.g. some mobile browsers).
    try {
      await navigator.clipboard.writeText(url);
      setShareMsg("Link copied");
    } catch {
      try {
        if (!navigator.share) throw new Error("no share");
        await navigator.share({ url });
        return;
      } catch (e) {
        if (e?.name === "AbortError") return; // user closed the share sheet
        setShareMsg("Couldn't copy link");
      }
    }
    setTimeout(() => setShareMsg(""), 2000);
  };

  const [optimisticLike, switchOptimisticLike] = useOptimistic(
    likeState,
    (state) => ({
      likeCount: state.isLiked ? state.likeCount - 1 : state.likeCount + 1,
      isLiked: !state.isLiked,
    })
  );

  const likeAction = async () => {
    switchOptimisticLike();
    try {
      await switchLike(postId);
      setLikeState((s) => ({
        likeCount: s.isLiked ? s.likeCount - 1 : s.likeCount + 1,
        isLiked: !s.isLiked,
      }));
    } catch (e) { console.log(e); }
  };

  const btn =
    "flex-1 h-11 flex items-center justify-center gap-2 rounded-xl text-sm font-medium transition-colors";

  return (
    <div className="flex items-center gap-1 pt-2 border-t border-gray-100">
      {/* Like */}
      <form action={likeAction} className="flex-1 flex">
        <button
          type="submit"
          aria-pressed={optimisticLike.isLiked}
          aria-label={`${optimisticLike.isLiked ? "Unlike" : "Like"}, ${optimisticLike.likeCount} likes`}
          className={`${btn} ${
            optimisticLike.isLiked
              ? "text-rose-600 hover:bg-rose-50"
              : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
          }`}
        >
          <Icon fill={optimisticLike.isLiked ? "currentColor" : "none"}>
            <path d="M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-3 4.5 4.5 0 0 1 8 3c0 6-8 11-8 11Z" />
          </Icon>
          <span>{optimisticLike.likeCount}</span>
        </button>
      </form>

      {/* Comment */}
      <button
        onClick={onCommentClick}
        aria-label={`Comments, ${commentNumber}`}
        className={`${btn} text-gray-600 hover:bg-gray-100 hover:text-gray-900`}
      >
        <Icon>
          <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z" />
        </Icon>
        <span>{commentNumber}</span>
      </button>

      {/* Share */}
      <button
        type="button"
        onClick={share}
        className={`${btn} text-gray-600 hover:bg-gray-100 hover:text-gray-900`}
      >
        <Icon>
          <path d="M4 12v7h16v-7M12 3v12M7 8l5-5 5 5" />
        </Icon>
        <span aria-live="polite">{shareMsg || "Share"}</span>
      </button>
    </div>
  );
}

function Icon({ children, fill = "none" }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill={fill}
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}
