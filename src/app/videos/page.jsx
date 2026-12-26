import ExploreShell from "@/components/explore/ExploreShell";
import VideosClient from "@/components/explore/VideosClient";

export const metadata = { title: "Videos" };

export default function VideosPage() {
  return (
    <ExploreShell icon="videos" title="Videos" subtitle="Watch and share videos from creators you follow">
      <VideosClient />
    </ExploreShell>
  );
}
