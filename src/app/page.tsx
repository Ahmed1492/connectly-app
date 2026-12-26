import Stories from "@/components/Stories";
import Feed from "@/components/feed/Feed";
import FeedSection from "@/components/feed/FeedSection";
import HomeNav from "@/components/home/HomeNav";
import HomeAside from "@/components/home/HomeAside";

export const dynamic = "force-dynamic";

const Homepage = () => {
  return (
    <div className="max-w-[1240px] mx-auto flex gap-8 pt-8 items-start">
      {/* Left: navigation */}
      <aside className="hidden xl:block w-[220px] shrink-0 sticky top-24">
        <HomeNav />
      </aside>
      {/* Center: stories, composer, feed */}
      <main className="flex-1 min-w-0 max-w-[660px] mx-auto flex flex-col gap-5">
        <Stories />
        <FeedSection feedSlot={<Feed />} />
      </main>
      {/* Right: requests and people */}
      <aside className="hidden lg:block w-[300px] shrink-0 sticky top-24">
        <HomeAside />
      </aside>
    </div>
  );
};

export default Homepage;
