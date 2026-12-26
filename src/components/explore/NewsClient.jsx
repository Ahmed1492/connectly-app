"use client";

import { useState } from "react";
import Image from "next/image";
import Icon from "@/components/Icon";
import { Chips } from "@/components/explore/Chips";
import { newsArticles, newsCategories, trendingTopics } from "@/lib/dummyData";

export default function NewsClient() {
  const [category, setCategory] = useState("Top stories");
  const [saved, setSaved] = useState(() => new Set());

  const list = category === "Top stories" ? newsArticles : newsArticles.filter((a) => a.category === category);
  const [lead, ...rest] = list;

  const toggleSave = (id) =>
    setSaved((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });

  const saveButton = (id, light) => (
    <button
      type="button"
      onClick={() => toggleSave(id)}
      aria-label={saved.has(id) ? "Remove from saved" : "Save article"}
      aria-pressed={saved.has(id)}
      className={`p-1.5 rounded-lg transition-colors ${
        saved.has(id) ? "text-blue-600 bg-blue-50" : light ? "text-white/90 hover:bg-white/20" : "text-gray-400 hover:text-gray-700 hover:bg-gray-100"
      }`}
    >
      <Icon name="bookmark" size={16} fill={saved.has(id) ? "currentColor" : "none"} />
    </button>
  );

  return (
    <>
      <Chips items={newsCategories} active={category} onChange={setCategory} />

      {lead && (
        <article className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="relative h-56 sm:h-72">
            <Image src={lead.img} alt="" fill className="object-cover" priority />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
            <div className="absolute top-3 right-3">{saveButton(lead.id, true)}</div>
            <div className="absolute bottom-0 left-0 right-0 p-5 text-white">
              <span className="bg-blue-600 text-[11px] font-bold uppercase tracking-wide px-2 py-0.5 rounded">{lead.category}</span>
              <h2 className="font-bold text-xl leading-snug mt-2">{lead.title}</h2>
              <p className="text-xs text-white/80 mt-1">{lead.source} · {lead.time} · {lead.readTime} read</p>
            </div>
          </div>
          <p className="p-5 text-sm text-gray-600 leading-relaxed">{lead.excerpt}</p>
        </article>
      )}

      {/* Trending (shown in the main column so it is visible on all screen sizes) */}
      {category === "Top stories" && (
        <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
          <h2 className="font-bold text-gray-800 flex items-center gap-2 mb-3">
            <Icon name="trending" size={18} className="text-blue-600" />Trending now
          </h2>
          <div className="flex flex-wrap gap-2">
            {trendingTopics.map((t) => (
              <span key={t.tag} className="bg-gray-50 border border-gray-100 rounded-xl px-3 py-2">
                <span className="text-sm font-semibold text-gray-800">{t.tag}</span>
                <span className="text-xs text-gray-400 ml-2">{t.posts} posts</span>
              </span>
            ))}
          </div>
        </section>
      )}

      <section className="bg-white rounded-2xl shadow-sm border border-gray-100 divide-y divide-gray-100">
        {rest.length === 0 && <p className="p-5 text-sm text-gray-500 text-center">No more stories in this category.</p>}
        {rest.map((a) => (
          <article key={a.id} className="p-4 flex gap-4 hover:bg-gray-50/60 transition-colors">
            <div className="relative w-28 h-24 sm:w-36 sm:h-24 rounded-xl overflow-hidden flex-shrink-0">
              <Image src={a.img} alt="" fill className="object-cover" />
            </div>
            <div className="flex-1 min-w-0 flex flex-col">
              <p className="text-[11px] font-bold uppercase tracking-wide text-blue-600">{a.category}</p>
              <h3 className="font-semibold text-sm sm:text-[15px] text-gray-900 leading-snug line-clamp-2 mt-0.5">{a.title}</h3>
              <p className="text-xs text-gray-500 line-clamp-2 mt-1 hidden sm:block">{a.excerpt}</p>
              <div className="flex items-center justify-between mt-auto pt-1">
                <p className="text-xs text-gray-400 flex items-center gap-1">
                  {a.source} · {a.time} · <Icon name="clock" size={11} /> {a.readTime}
                </p>
                {saveButton(a.id)}
              </div>
            </div>
          </article>
        ))}
      </section>
    </>
  );
}
