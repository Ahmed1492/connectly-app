"use client";

import { useState } from "react";
import Image from "next/image";
import Icon from "@/components/Icon";
import { Chips, formatCount } from "@/components/explore/Chips";
import { courses, courseCategories } from "@/lib/dummyData";

function Stars({ rating }) {
  return (
    <span className="flex items-center gap-0.5 text-amber-500" aria-label={`Rated ${rating} out of 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Icon key={i} name="star" size={12} fill={rating >= i - 0.25 ? "currentColor" : "none"} />
      ))}
    </span>
  );
}

export default function CoursesClient() {
  const [category, setCategory] = useState("All");
  const [enrolled, setEnrolled] = useState(() => new Set(courses.filter((c) => c.progress != null).map((c) => c.id)));

  const inProgress = courses.filter((c) => enrolled.has(c.id));
  const catalog = courses.filter((c) => !enrolled.has(c.id) && (category === "All" || c.category === category));

  const enroll = (id) => setEnrolled((prev) => new Set(prev).add(id));

  return (
    <>
      {/* Continue learning */}
      {inProgress.length > 0 && (
        <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
          <h2 className="font-bold text-gray-800 mb-4">Continue learning</h2>
          <div className="flex flex-col gap-3">
            {inProgress.map((c) => {
              const progress = c.progress ?? 0;
              return (
                <div key={c.id} className="flex items-center gap-3 p-2 rounded-xl hover:bg-gray-50 transition-colors">
                  <div className="relative w-24 h-16 rounded-lg overflow-hidden flex-shrink-0">
                    <Image src={c.img} alt="" fill className="object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm text-gray-800 line-clamp-1">{c.title}</p>
                    <p className="text-xs text-gray-500">{c.instructor.name} · {Math.round((progress / 100) * c.lessons)} of {c.lessons} lessons</p>
                    <div className="flex items-center gap-2 mt-1.5">
                      <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                        <div className="h-full bg-blue-600 rounded-full" style={{ width: `${progress}%` }} />
                      </div>
                      <span className="text-xs font-semibold text-gray-600 w-9 text-right">{progress}%</span>
                    </div>
                  </div>
                  <button type="button" className="hidden sm:flex items-center gap-1 text-xs font-semibold text-blue-600 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-lg transition-colors">
                    <Icon name="play" size={12} fill="currentColor" />{progress === 0 ? "Start" : "Resume"}
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}

      <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
        <h2 className="font-bold text-gray-800 mb-3">Browse courses</h2>
        <Chips items={courseCategories} active={category} onChange={setCategory} />
        {catalog.length === 0 ? (
          <p className="text-sm text-gray-500 text-center py-10">You&apos;re enrolled in every course in this category.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
            {catalog.map((c) => (
              <article key={c.id} className="border border-gray-100 rounded-2xl overflow-hidden hover:border-blue-200 hover:shadow-sm transition-all flex flex-col">
                <div className="relative h-32">
                  <Image src={c.img} alt="" fill className="object-cover" />
                  {c.bestseller && (
                    <span className="absolute top-2 left-2 bg-amber-400 text-amber-950 text-[11px] font-bold px-2 py-0.5 rounded">Bestseller</span>
                  )}
                  <span className="absolute top-2 right-2 bg-white/90 text-gray-700 text-[11px] font-semibold px-2 py-0.5 rounded-full">{c.level}</span>
                </div>
                <div className="p-3 flex flex-col flex-1">
                  <h3 className="font-semibold text-sm text-gray-900 leading-snug line-clamp-2">{c.title}</h3>
                  <div className="flex items-center gap-1.5 mt-1.5">
                    <Image src={c.instructor.avatar} alt="" width={18} height={18} className="w-[18px] h-[18px] rounded-full object-cover" />
                    <span className="text-xs text-gray-500">{c.instructor.name}</span>
                  </div>
                  <div className="flex items-center gap-1.5 mt-1.5 text-xs">
                    <span className="font-bold text-amber-600">{c.rating.toFixed(1)}</span>
                    <Stars rating={c.rating} />
                    <span className="text-gray-400">({formatCount(c.reviews)})</span>
                  </div>
                  <p className="text-xs text-gray-400 mt-1">
                    <Icon name="clock" size={11} className="inline -mt-0.5 mr-1" />{c.hours} hours · {c.lessons} lessons · {formatCount(c.students)} students
                  </p>
                  <div className="flex items-center justify-between mt-auto pt-3">
                    <span className={`font-bold ${c.price === 0 ? "text-green-600" : "text-gray-900"}`}>
                      {c.price === 0 ? "Free" : `$${c.price.toFixed(2)}`}
                    </span>
                    <button
                      type="button"
                      onClick={() => enroll(c.id)}
                      className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors"
                    >
                      {c.price === 0 ? "Enroll free" : "Enroll"}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
