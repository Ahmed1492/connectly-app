import ExploreShell from "@/components/explore/ExploreShell";
import NewsClient from "@/components/explore/NewsClient";

export const metadata = { title: "News Feed" };

export default function NewsPage() {
  return (
    <ExploreShell icon="news" title="News Feed" subtitle="The latest updates, picked for you">
      <NewsClient />
    </ExploreShell>
  );
}
