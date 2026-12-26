"use client";

import { useState, useRef, useEffect, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { sendMessage, getOrCreateConversation } from "@/lib/actions";
import Icon from "@/components/Icon";

/* ── Helpers ── */

const displayName = (u) =>
  u?.name && u?.surname ? `${u.name} ${u.surname}` : u?.name || u?.username || "";

function listTime(date) {
  const d = new Date(date);
  const now = new Date();
  if (d.toDateString() === now.toDateString()) {
    return d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  }
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (d.toDateString() === yesterday.toDateString()) return "Yesterday";
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

const clock = (date) =>
  new Date(date).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });

function dayLabel(date) {
  const d = new Date(date);
  const now = new Date();
  if (d.toDateString() === now.toDateString()) return "Today";
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (d.toDateString() === yesterday.toDateString()) return "Yesterday";
  return d.toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" });
}

// Split messages into days, and each day into runs by the same sender
// (a new run starts after 5 minutes of quiet).
function groupMessages(messages) {
  const days = [];
  for (const m of messages) {
    const label = dayLabel(m.createdAt);
    let day = days[days.length - 1];
    if (!day || day.label !== label) {
      day = { label, runs: [] };
      days.push(day);
    }
    const run = day.runs[day.runs.length - 1];
    const last = run?.messages[run.messages.length - 1];
    if (run && run.senderId === m.senderId && new Date(m.createdAt) - new Date(last.createdAt) < 5 * 60 * 1000) {
      run.messages.push(m);
    } else {
      day.runs.push({ senderId: m.senderId, messages: [m] });
    }
  }
  return days;
}

const QUICK_REPLIES = ["Sounds good", "See you then", "Thanks!", "On my way"];

function Avatar({ user, size = 44, className = "" }) {
  return (
    <Image
      src={user?.avatar || "/noAvatar.png"}
      alt=""
      width={size}
      height={size}
      className={`rounded-full object-cover flex-shrink-0 ${className}`}
      style={{ width: size, height: size }}
    />
  );
}

/* ── Page ── */

export default function MessagesClient({
  conversations: initialConvs,
  activeConversation: initialActive,
  currentUserId,
  followings,
  myReadReceipts = true,
}) {
  const [conversations, setConversations] = useState(initialConvs);
  const [active, setActive] = useState(initialActive);
  const [messages, setMessages] = useState(initialActive?.messages || []);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");
  const [showNewChat, setShowNewChat] = useState(false);
  const [filter, setFilter] = useState("all"); // "all" | "unread"
  const [search, setSearch] = useState("");
  const [startingChat, setStartingChat] = useState(null);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const router = useRouter();
  const [, startTransition] = useTransition();

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages.length, active?.id]);

  useEffect(() => {
    if (active) inputRef.current?.focus();
  }, [active?.id]);

  // Live updates: re-fetch from the server every 5 s while the tab is visible…
  useEffect(() => {
    const id = setInterval(() => {
      if (document.visibilityState === "visible") router.refresh();
    }, 5000);
    return () => clearInterval(id);
  }, [router]);

  // …and take in the fresh server data, keeping any message still being sent.
  useEffect(() => {
    setConversations(initialConvs);
  }, [initialConvs]);
  useEffect(() => {
    if (!initialActive) return;
    setActive((cur) => (cur && cur.id === initialActive.id ? initialActive : cur));
    setMessages((prev) => {
      if (active && active.id !== initialActive.id) return prev;
      const server = initialActive.messages || [];
      const serverIds = new Set(server.map((m) => m.id));
      const pending = prev.filter((m) => m.optimistic || (m.justSent && !serverIds.has(m.id)));
      return [...server, ...pending];
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialActive]);

  const openConversation = (conv) => {
    if (conv.id === active?.id) return;
    setActive(conv);
    // The inbox only holds each chat's last message; wait for the full thread.
    setMessages([]);
    setSendError("");
    router.push(`/messages?conv=${conv.id}`, { scroll: false });
  };

  const closeConversation = () => {
    setActive(null);
    router.push("/messages", { scroll: false });
  };

  const startNewChat = async (user) => {
    setStartingChat(user.id);
    try {
      const conv = await getOrCreateConversation(user.id);
      setConversations((prev) => (prev.find((c) => c.id === conv.id) ? prev : [conv, ...prev]));
      setActive(conv);
      setMessages(conv.messages || []);
      setShowNewChat(false);
      setSearch("");
      router.push(`/messages?conv=${conv.id}`, { scroll: false });
    } catch (e) {
      console.error(e);
    } finally {
      setStartingChat(null);
    }
  };

  const send = async (raw) => {
    const msgText = (raw ?? text).trim();
    if (!msgText || !active || sending) return;
    if (raw === undefined) setText("");
    setSendError("");
    setSending(true);

    const optimistic = {
      id: Date.now(),
      text: msgText,
      createdAt: new Date(),
      read: false,
      senderId: currentUserId,
      sender: { id: currentUserId, username: "me", avatar: null },
      optimistic: true,
    };
    setMessages((prev) => [...prev, optimistic]);

    try {
      const created = await sendMessage(active.id, msgText);
      setMessages((prev) => prev.map((m) => (m.id === optimistic.id ? { ...created, justSent: true } : m)));
      setConversations((prev) =>
        prev
          .map((c) => (c.id === active.id ? { ...c, messages: [created], updatedAt: new Date() } : c))
          .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
      );
      startTransition(() => router.refresh());
    } catch (e) {
      console.error(e);
      setMessages((prev) => prev.filter((m) => m.id !== optimistic.id));
      if (raw === undefined) setText(msgText);
      setSendError("Message not sent. You may not be able to message this user.");
    } finally {
      setSending(false);
    }
  };

  const getOtherUser = (conv) => conv.participants?.find((p) => p.user.id !== currentUserId)?.user;
  const isUnread = (conv) => {
    const last = conv.messages?.[0];
    return !!last && !last.read && last.senderId !== currentUserId;
  };

  const q = search.trim().toLowerCase();
  const visibleConvs = conversations.filter((c) => {
    const other = getOtherUser(c);
    if (!other) return false;
    if (filter === "unread" && !isUnread(c)) return false;
    return !q || displayName(other).toLowerCase().includes(q) || other.username.toLowerCase().includes(q);
  });
  const unreadTotal = conversations.filter(isUnread).length;
  const visibleFollowings = followings.filter(
    (u) => !q || displayName(u).toLowerCase().includes(q) || u.username.toLowerCase().includes(q)
  );

  const otherUser = active ? getOtherUser(active) : null;
  const showReceipts = myReadReceipts && otherUser?.readReceipts !== false;
  const lastMine = [...messages].reverse().find((m) => m.senderId === currentUserId && !m.optimistic);
  const days = groupMessages(messages);
  // Full history for this chat hasn't arrived from the server yet.
  const loadingThread = !!active && initialActive?.id !== active.id;

  return (
    <div className="max-w-[1240px] mx-auto pt-6 pb-6">
      <div className="flex gap-4 h-[calc(100vh-112px)] min-h-[560px]">
        {/* ── Inbox ── */}
        <section
          aria-label="Inbox"
          className={`${active ? "hidden md:flex" : "flex"} w-full md:w-[380px] flex-shrink-0 bg-white rounded-2xl border border-gray-200 flex-col overflow-hidden`}
        >
          <div className="p-5 pb-3 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-3">
              <h1 className="text-2xl font-bold text-gray-900">{showNewChat ? "New message" : "Inbox"}</h1>
              <button
                onClick={() => {
                  setShowNewChat((v) => !v);
                  setSearch("");
                }}
                className={`h-10 px-4 rounded-xl text-sm font-semibold transition-colors ${
                  showNewChat ? "bg-gray-100 text-gray-800 hover:bg-gray-200" : "bg-blue-600 text-white hover:bg-blue-700"
                }`}
              >
                {showNewChat ? "Cancel" : "New message"}
              </button>
            </div>

            <label className="flex items-center gap-2 h-11 px-3 rounded-xl bg-gray-100 text-gray-500 focus-within:bg-white focus-within:ring-2 focus-within:ring-blue-500">
              <Icon name="search" size={16} />
              <span className="sr-only">{showNewChat ? "Search people you follow" : "Search conversations"}</span>
              <input
                className="flex-1 min-w-0 outline-none bg-transparent text-sm text-gray-900 placeholder-gray-500"
                placeholder={showNewChat ? "Search people you follow" : "Search conversations"}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </label>

            {!showNewChat && (
              <div role="tablist" aria-label="Filter conversations" className="flex gap-2">
                {[
                  { id: "all", label: "All" },
                  { id: "unread", label: unreadTotal ? `Unread · ${unreadTotal}` : "Unread" },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    role="tab"
                    aria-selected={filter === tab.id}
                    onClick={() => setFilter(tab.id)}
                    className={`h-9 px-4 rounded-full text-[13px] font-semibold transition-colors ${
                      filter === tab.id ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex-1 overflow-y-auto px-3 pb-3">
            {showNewChat ? (
              <>
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider px-2 py-2">People you follow</p>
                {visibleFollowings.length === 0 ? (
                  <p className="text-sm text-gray-500 text-center py-10">No one found</p>
                ) : (
                  visibleFollowings.map((u) => (
                    <button
                      key={u.id}
                      onClick={() => startNewChat(u)}
                      disabled={startingChat === u.id}
                      className="w-full flex items-center gap-3 p-3 rounded-2xl hover:bg-gray-50 text-start"
                    >
                      <Avatar user={u} size={44} />
                      <span className="flex-1 min-w-0">
                        <span className="block font-semibold text-[15px] text-gray-900 truncate">{displayName(u)}</span>
                        <span className="block text-xs text-gray-500">@{u.username}</span>
                      </span>
                      {startingChat === u.id ? (
                        <span className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <Icon name="message" size={18} className="text-gray-400" />
                      )}
                    </button>
                  ))
                )}
              </>
            ) : visibleConvs.length === 0 ? (
              <div className="flex flex-col items-center justify-center text-center h-full pb-10 px-6">
                <div className="w-12 h-12 rounded-full bg-gray-100 text-gray-500 flex items-center justify-center mb-3">
                  <Icon name="message" size={22} />
                </div>
                <p className="text-sm font-semibold text-gray-900">
                  {filter === "unread" ? "You're all caught up" : q ? "No conversations match" : "No conversations yet"}
                </p>
                {filter === "all" && !q && (
                  <button onClick={() => setShowNewChat(true)} className="mt-2 text-sm font-semibold text-blue-600 hover:text-blue-800">
                    Start a new chat
                  </button>
                )}
              </div>
            ) : (
              <ul className="flex flex-col gap-1">
                {visibleConvs.map((conv) => {
                  const other = getOtherUser(conv);
                  const last = conv.messages?.[0];
                  const unread = isUnread(conv);
                  const isActive = active?.id === conv.id;
                  return (
                    <li key={conv.id}>
                      <button
                        onClick={() => openConversation(conv)}
                        aria-current={isActive ? "true" : undefined}
                        className={`w-full flex gap-3 p-3 rounded-2xl text-start transition-colors ${
                          isActive ? "bg-blue-50" : "hover:bg-gray-50"
                        }`}
                      >
                        <Avatar user={other} size={44} />
                        <span className="flex-1 min-w-0">
                          <span className="flex items-center justify-between gap-2">
                            <span className={`text-[15px] truncate ${unread ? "font-bold text-gray-900" : "font-semibold text-gray-900"}`}>
                              {displayName(other)}
                            </span>
                            {unread ? (
                              <span className="w-2.5 h-2.5 rounded-full bg-blue-600 flex-shrink-0" aria-label="Unread" />
                            ) : last ? (
                              <span className="text-xs text-gray-500 flex-shrink-0">{listTime(last.createdAt)}</span>
                            ) : null}
                          </span>
                          <span
                            className={`block mt-0.5 text-[13px] leading-snug line-clamp-2 ${
                              unread ? "text-gray-900 font-semibold" : "text-gray-600"
                            }`}
                          >
                            {last ? (last.senderId === currentUserId ? `You: ${last.text}` : last.text) : "No messages yet"}
                          </span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </section>

        {/* ── Thread ── */}
        {active && otherUser ? (
          <section aria-label={`Conversation with ${displayName(otherUser)}`} className="flex-1 min-w-0 bg-white rounded-2xl border border-gray-200 flex flex-col overflow-hidden">
            <header className="flex items-center gap-3 px-5 py-4 border-b border-gray-100 flex-shrink-0">
              <button
                onClick={closeConversation}
                aria-label="Back to inbox"
                className="md:hidden w-10 h-10 -ms-2 rounded-xl flex items-center justify-center text-gray-700 hover:bg-gray-100"
              >
                <Icon name="chevronRight" size={20} className="rotate-180 rtl:rotate-0" />
              </button>
              <Avatar user={otherUser} size={48} />
              <div className="flex-1 min-w-0">
                <p className="text-lg font-bold text-gray-900 truncate">{displayName(otherUser)}</p>
                <p className="text-sm text-gray-500 truncate">@{otherUser.username}</p>
              </div>
              <Link
                href={`/profile/${otherUser.username}`}
                className="h-10 px-4 rounded-xl bg-gray-100 hover:bg-gray-200 text-sm font-semibold text-gray-800 flex items-center"
              >
                Profile
              </Link>
            </header>

            <div className="flex-1 overflow-y-auto px-5 py-5">
              {loadingThread ? (
                <div className="h-full flex items-center justify-center" role="status" aria-label="Loading messages">
                  <span className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                </div>
              ) : messages.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center">
                  <Avatar user={otherUser} size={64} />
                  <p className="mt-3 text-base font-semibold text-gray-900">{displayName(otherUser)}</p>
                  <p className="text-sm text-gray-500 mt-1">Say hello to start the conversation.</p>
                </div>
              ) : (
                <div className="flex flex-col gap-5">
                  {days.map((day) => (
                    <div key={day.label} className="flex flex-col gap-4">
                      <div className="flex items-center gap-3" role="separator" aria-label={day.label}>
                        <span className="flex-1 h-px bg-gray-200" />
                        <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">{day.label}</span>
                        <span className="flex-1 h-px bg-gray-200" />
                      </div>
                      {day.runs.map((run) => {
                        const isMe = run.senderId === currentUserId;
                        return (
                          <div
                            key={run.messages[0].id}
                            className={`flex flex-col gap-1 max-w-[75%] md:max-w-[62%] ${isMe ? "self-end items-end" : "self-start items-start"}`}
                          >
                            <p className="text-xs font-semibold text-gray-500 mb-0.5">
                              {isMe ? "You" : otherUser.name || otherUser.username} · {clock(run.messages[0].createdAt)}
                            </p>
                            {run.messages.map((msg, i) => {
                              const first = i === 0;
                              const shape = isMe
                                ? first ? "rounded-2xl rounded-br-md" : "rounded-2xl rounded-tr-md rounded-br-md"
                                : first ? "rounded-2xl rounded-bl-md" : "rounded-2xl rounded-tl-md rounded-bl-md";
                              return (
                                <p
                                  key={msg.id}
                                  className={`px-4 py-2.5 text-[15px] leading-relaxed whitespace-pre-wrap break-words ${shape} ${
                                    isMe ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-900"
                                  } ${msg.optimistic ? "opacity-70" : ""}`}
                                >
                                  {msg.text}
                                </p>
                              );
                            })}
                            {isMe && run.messages.some((m) => m.id === lastMine?.id) && (
                              <span className="text-xs text-gray-500">
                                {showReceipts && lastMine.read ? "Seen" : "Sent"}
                              </span>
                            )}
                            {isMe && run.messages[run.messages.length - 1].optimistic && (
                              <span className="text-xs text-gray-500">Sending…</span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ))}
                  <div ref={messagesEndRef} />
                </div>
              )}
            </div>

            <div className="px-5 pb-5 pt-2 flex flex-col gap-2.5 flex-shrink-0">
              <div className="flex gap-2 flex-wrap" aria-label="Quick replies">
                {QUICK_REPLIES.map((reply) => (
                  <button
                    key={reply}
                    onClick={() => send(reply)}
                    disabled={sending}
                    className="h-9 px-3.5 rounded-full border border-gray-200 bg-white text-[13px] font-medium text-gray-800 hover:bg-gray-50 disabled:opacity-50"
                  >
                    {reply}
                  </button>
                ))}
              </div>
              {sendError && (
                <p role="alert" className="text-sm text-red-600">{sendError}</p>
              )}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  send();
                }}
                className="flex items-end gap-2 bg-gray-100 rounded-2xl p-2 ps-4 focus-within:bg-white focus-within:ring-2 focus-within:ring-blue-500"
              >
                <label htmlFor="message-input" className="sr-only">Message {displayName(otherUser)}</label>
                <textarea
                  id="message-input"
                  ref={inputRef}
                  rows={1}
                  className="flex-1 min-w-0 self-center resize-none outline-none bg-transparent text-[15px] text-gray-900 placeholder-gray-500 py-2 max-h-32"
                  placeholder={`Reply to ${otherUser.name || otherUser.username}…`}
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      send();
                    }
                  }}
                  maxLength={1000}
                />
                <button
                  type="submit"
                  disabled={!text.trim() || sending}
                  className="h-11 px-5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white text-sm font-semibold flex items-center gap-2"
                >
                  {sending ? (
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" aria-label="Sending" />
                  ) : (
                    "Send"
                  )}
                </button>
              </form>
            </div>
          </section>
        ) : (
          <section className="hidden md:flex flex-1 min-w-0 bg-white rounded-2xl border border-gray-200 flex-col items-center justify-center text-center p-8">
            <div className="w-16 h-16 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mb-4">
              <Icon name="message" size={28} />
            </div>
            <h2 className="text-lg font-bold text-gray-900">Your messages</h2>
            <p className="text-sm text-gray-500 mt-1 mb-4">Pick a conversation from your inbox, or start a new one.</p>
            <button
              onClick={() => setShowNewChat(true)}
              className="h-11 px-5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold"
            >
              New message
            </button>
          </section>
        )}
      </div>
    </div>
  );
}
