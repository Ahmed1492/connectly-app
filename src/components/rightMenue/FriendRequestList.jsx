"use client";
import { acceptFollowRequest, rejectFollowRequest } from "@/lib/actions";
import Image from "next/image";
import Link from "next/link";
import React, { useOptimistic, useState } from "react";
import Icon from "@/components/Icon";

export default function FriendRequestList({ requests, variant = "default" }) {
  const [requestsState, setRequestsState] = useState(requests);
  const [optimisticRequests, removeOptimisticRequest] = useOptimistic(
    requestsState,
    (state, value) => state.filter((newState) => newState.id !== value)
  );

  const accept = async (requestId, userId) => {
    removeOptimisticRequest(requestId);
    try {
      await acceptFollowRequest(userId);
      setRequestsState((prev) => prev.filter((req) => req.id !== requestId));
    } catch (error) {
      console.log(error);
    }
  };

  const reject = async (requestId, userId) => {
    removeOptimisticRequest(requestId);
    try {
      await rejectFollowRequest(userId);
      setRequestsState((prev) => prev.filter((req) => req.id !== requestId));
    } catch (error) {
      console.log(error);
    }
  };
  if (requests.length === 0) return null;

  if (variant === "calm") {
    return (
      <div className="flex flex-col gap-3">
        {optimisticRequests.map((req) => {
          const name =
            req.sender.name && req.sender.surname
              ? req.sender.name + " " + req.sender.surname
              : req.sender.username;
          return (
            <div key={req.id} className="flex items-center gap-2.5">
              <Image
                src={req.sender.avatar || "/noAvatar.png"}
                alt=""
                className="w-10 h-10 rounded-full object-cover flex-shrink-0"
                width={40}
                height={40}
              />
              <Link
                href={`/profile/${req.sender.username}`}
                className="flex-1 min-w-0 truncate text-sm font-medium text-gray-900 hover:text-blue-600"
              >
                {name}
              </Link>
              <form action={() => accept(req.id, req.sender.id)}>
                <button className="h-9 px-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-[13px] font-semibold transition-colors">
                  Accept
                </button>
              </form>
              <form action={() => reject(req.id, req.sender.id)}>
                <button
                  aria-label={`Decline ${name}`}
                  className="w-9 h-9 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-600 flex items-center justify-center transition-colors"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
                    <path d="M18 6 6 18M6 6l12 12" />
                  </svg>
                </button>
              </form>
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div>
      {optimisticRequests.map((req) => (
        <div key={req.id} className="flex justify-between items-center">
          {/* LEFT */}
          <div className="flex gap-2  text-sm items-center">
            <Image
              src={req.sender.avatar || "/noAvatar.png"}
              alt=""
              className="w-9 h-9 rounded-full object-cover"
              width={36}
              height={36}
            />
            <Link
              href={`/profile/${req.sender.username}`}
              className="font-bold text-gray-800 "
            >
              {req.sender.name && req.sender.surname
                ? req.sender.name + " " + req.sender.surname
                : req.sender.username}
            </Link>
          </div>
          {/* RIGHT */}
          <div className="flex items-center gap-2">
            <form action={() => accept(req.id, req.sender.id)}>
              <button
                aria-label={`Accept ${req.sender.username}`}
                className="w-8 h-8 flex items-center justify-center rounded-full bg-blue-600 text-white hover:bg-blue-700 transition-colors"
              >
                <Icon name="check" size={16} strokeWidth={2.5} />
              </button>
            </form>
            <form action={() => reject(req.id, req.sender.id)}>
              <button
                aria-label={`Decline ${req.sender.username}`}
                className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors"
              >
                <Icon name="close" size={16} strokeWidth={2.5} />
              </button>
            </form>
          </div>
        </div>
      ))}
    </div>
  );
}
