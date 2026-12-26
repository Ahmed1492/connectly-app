"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Icon from "@/components/Icon";
import { Chips, formatCount } from "@/components/explore/Chips";
import { groups as allGroups, groupCategories, groupActivity } from "@/lib/dummyData";

export default function GroupsClient() {
  const [joined, setJoined] = useState(() => new Set(allGroups.filter((g) => g.joined).map((g) => g.id)));
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");

  const toggle = (id) =>
    setJoined((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });

  const myGroups = allGroups.filter((g) => joined.has(g.id));
  const discover = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allGroups.filter(
      (g) =>
        !joined.has(g.id) &&
        (category === "All" || g.category === category) &&
        (!q || g.name.toLowerCase().includes(q) || g.about.toLowerCase().includes(q))
    );
  }, [joined, category, query]);

  const groupById = (id) => allGroups.find((g) => g.id === id);

  return (
    <>
      {/* Your groups */}
      <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-gray-800">Your groups <span className="text-gray-400 font-medium">· {myGroups.length}</span></h2>
        </div>
        {myGroups.length === 0 ? (
          <p className="text-sm text-gray-500 py-4 text-center">You haven&apos;t joined any groups yet. Find one below.</p>
        ) : (
          <div className="flex flex-col gap-1">
            {myGroups.map((g) => (
              <div key={g.id} className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-gray-50 transition-colors">
                <Image src={g.img} alt="" width={52} height={52} className="w-[52px] h-[52px] rounded-xl object-cover flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-semibold text-sm text-gray-800 truncate">{g.name}</p>
                    {g.privacy === "Private" && (
                      <span className="text-[10px] bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded-full inline-flex items-center gap-0.5 flex-shrink-0">
                        <Icon name="lock" size={10} />Private
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-500">{formatCount(g.members)} members · {g.postsPerDay} posts a day</p>
                </div>
                <button
                  type="button"
                  onClick={() => toggle(g.id)}
                  className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-gray-100 text-gray-600 hover:bg-red-50 hover:text-red-600 transition-colors"
                >
                  Leave
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Recent activity */}
      <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
        <h2 className="font-bold text-gray-800 mb-4">Recent activity</h2>
        <div className="flex flex-col divide-y divide-gray-100">
          {groupActivity.map((post) => {
            const g = groupById(post.groupId);
            return (
              <article key={post.id} className="py-4 first:pt-0 last:pb-0">
                <div className="flex items-center gap-3">
                  <Image src={post.author.avatar} alt="" width={40} height={40} className="w-10 h-10 rounded-full object-cover" />
                  <div className="min-w-0">
                    <p className="text-sm text-gray-800 truncate">
                      <span className="font-semibold">{post.author.name}</span>
                      <span className="text-gray-400"> in </span>
                      <span className="font-semibold text-blue-600">{g.name}</span>
                    </p>
                    <p className="text-xs text-gray-400">{post.time} ago</p>
                  </div>
                </div>
                <p className="text-sm text-gray-700 mt-3 leading-relaxed">{post.text}</p>
                {post.img && (
                  <div className="relative h-56 mt-3 rounded-xl overflow-hidden">
                    <Image src={post.img} alt="" fill className="object-cover" />
                  </div>
                )}
                <div className="flex items-center gap-5 mt-3 text-xs text-gray-500">
                  <span className="flex items-center gap-1.5"><Icon name="heart" size={14} />{post.likes}</span>
                  <span className="flex items-center gap-1.5"><Icon name="message" size={14} />{post.comments} comments</span>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Discover */}
      <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <h2 className="font-bold text-gray-800">Discover groups</h2>
          <label className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 sm:w-60">
            <Icon name="search" size={16} className="text-gray-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="flex-1 outline-none bg-transparent text-sm placeholder-gray-400 min-w-0"
              placeholder="Search groups"
              aria-label="Search groups"
            />
          </label>
        </div>
        <Chips items={groupCategories} active={category} onChange={setCategory} />
        {discover.length === 0 ? (
          <p className="text-sm text-gray-500 text-center py-10">No groups match your search.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
            {discover.map((g) => (
              <div key={g.id} className="border border-gray-100 rounded-2xl overflow-hidden hover:border-blue-200 hover:shadow-sm transition-all flex flex-col">
                <div className="relative h-28">
                  <Image src={g.img} alt="" fill className="object-cover" />
                  <span className="absolute top-2 left-2 bg-white/90 text-gray-700 text-[11px] font-semibold px-2 py-0.5 rounded-full">{g.category}</span>
                </div>
                <div className="p-3 flex flex-col flex-1">
                  <p className="font-semibold text-sm text-gray-800 line-clamp-1">{g.name}</p>
                  <p className="text-xs text-gray-500 mt-0.5 flex items-center gap-1">
                    <Icon name={g.privacy === "Private" ? "lock" : "globe"} size={11} />
                    {g.privacy} · {formatCount(g.members)} members
                  </p>
                  <p className="text-xs text-gray-600 mt-2 line-clamp-2 flex-1">{g.about}</p>
                  <div className="flex items-center gap-1.5 mt-2 text-[11px] text-gray-400">
                    <Image src={g.admin.avatar} alt="" width={16} height={16} className="w-4 h-4 rounded-full object-cover" />
                    {g.mutual} friends are members
                  </div>
                  <button
                    type="button"
                    onClick={() => toggle(g.id)}
                    className="mt-3 w-full bg-blue-50 hover:bg-blue-100 text-blue-600 text-xs font-semibold py-2 rounded-xl transition-colors"
                  >
                    {g.privacy === "Private" ? "Request to join" : "Join group"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
