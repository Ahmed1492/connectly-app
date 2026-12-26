import ExploreShell from "@/components/explore/ExploreShell";
import CoursesClient from "@/components/explore/CoursesClient";

export const metadata = { title: "Courses" };

export default function CoursesPage() {
  return (
    <ExploreShell icon="courses" title="Courses" subtitle="Learn something new, at your own pace">
      <CoursesClient />
    </ExploreShell>
  );
}
