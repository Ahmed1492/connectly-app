"use client";

import { useState } from "react";
import Image from "next/image";
import Icon from "@/components/Icon";
import { Chips } from "@/components/explore/Chips";
import { featuredVideo, videos, videoCategories } from "@/lib/dummyData";

function PlayBadge({ size = "md" }) {
  const box = size === "lg" ? "w-16 h-16" : "w-12 h-12";
  return (
    <div className={`${box} bg-white/90 rounded-full flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform`}>
      <Icon name="play" size={size === "lg" ? 26 : 20} fill="currentColor" className="text-blue-600 ml-0.5" />
    </div>
  );
}

export default function VideosClient() {
  const [category, setCategory] = useState("All");
  const [saved, setSaved] = useState(() => new Set());
  const list = category === "All" ? videos : videos.filter((v) => v.category === category);

  const toggleSave = (id) =>
    setSaved((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });

  return (
    <>
      {/* Featured */}
      <article className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden group cursor-pointer">
        <div className="relative h-56 sm:h-72">
          <Image src={featuredVideo.img} alt="" fill className="object-cover" priority />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
          <div className="absolute inset-0 flex items-center justify-center"><PlayBadge size="lg" /></div>
          <span className="absolute top-3 left-3 bg-red-600 text-white text-[11px] font-bold uppercase tracking-wide px-2 py-0.5 rounded">Featured</span>
          <span className="absolute bottom-3 right-3 bg-black/70 text-white text-xs px-1.5 py-0.5 rounded font-medium">{featuredVideo.duration}</span>
          <div className="absolute bottom-3 left-4 right-20 text-white">
            <p className="font-bold text-lg leading-snug line-clamp-2">{featuredVideo.title}</p>
          </div>
        </div>
        <div className="p-4 flex items-start gap-3">
          <Image src={featuredVideo.avatar} alt="" width={40} height={40} className="w-10 h-10 rounded-full object-cover" />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-gray-800">{featuredVideo.channel}</p>
            <p className="text-xs text-gray-500">{featuredVideo.views} views · {featuredVideo.time}</p>
            <p className="text-sm text-gray-600 mt-2">{featuredVideo.desc}</p>
          </div>
        </div>
      </article>

      <Chips items={videoCategories} active={category} onChange={setCategory} />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {list.map((v) => (
          <article key={v.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow group">
            <div className="relative h-40 cursor-pointer">
              <Image src={v.img} alt="" fill className="object-cover group-hover:scale-105 transition-transform duration-300" />
              <div className="absolute inset-0 bg-black/15 group-hover:bg-black/30 transition-colors flex items-center justify-center">
                <PlayBadge />
              </div>
              <span className="absolute bottom-2 right-2 bg-black/70 text-white text-xs px-1.5 py-0.5 rounded font-medium">{v.duration}</span>
            </div>
            <div className="p-3 flex gap-3">
              <Image src={v.avatar} alt="" width={32} height={32} className="w-8 h-8 rounded-full object-cover flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm text-gray-800 line-clamp-2 group-hover:text-blue-600 transition-colors">{v.title}</p>
                <p className="text-xs text-gray-500 mt-1">{v.channel}</p>
                <p className="text-xs text-gray-400">{v.views} views · {v.time}</p>
              </div>
              <button
                type="button"
                onClick={() => toggleSave(v.id)}
                aria-label={saved.has(v.id) ? "Remove from saved" : "Save video"}
                aria-pressed={saved.has(v.id)}
                className={`self-start p-1.5 rounded-lg transition-colors ${saved.has(v.id) ? "text-blue-600 bg-blue-50" : "text-gray-400 hover:text-gray-700 hover:bg-gray-100"}`}
              >
                <Icon name="bookmark" size={16} fill={saved.has(v.id) ? "currentColor" : "none"} />
              </button>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
