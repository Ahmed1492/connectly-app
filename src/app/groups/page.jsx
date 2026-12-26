import ExploreShell from "@/components/explore/ExploreShell";
import GroupsClient from "@/components/explore/GroupsClient";

export const metadata = { title: "Groups" };

export default function GroupsPage() {
  return (
    <ExploreShell icon="groups" title="Groups" subtitle="Join communities around the things you love" action={<button type="button" className="flex-shrink-0 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-4 py-2 rounded-xl transition-colors">+ Create group</button>}>
      <GroupsClient />
    </ExploreShell>
  );
}
