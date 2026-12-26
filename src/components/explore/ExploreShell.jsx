import LeftMenue from "@/components/leftMenue/LeftMenue";
import RightMenue from "@/components/rightMenue/RightMenue";
import Icon from "@/components/Icon";

// Three-column layout shared by the Explore pages.
export default function ExploreShell({ icon, title, subtitle, action, children }) {
  return (
    <div className="flex gap-6 pt-6">
      <div className="hidden xl:block w-[30%]">
        <div className="sticky top-20"><LeftMenue type="home" /></div>
      </div>
      <div className="w-full lg:w-[70%] xl:w-[50%] flex flex-col gap-5 pb-10 min-w-0">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h1 className="font-bold text-gray-900 text-xl flex items-center gap-2">
              <Icon name={icon} size={22} className="text-blue-600" />
              {title}
            </h1>
            <p className="text-sm text-gray-500 mt-1">{subtitle}</p>
          </div>
          {action}
        </div>
        {children}
      </div>
      <div className="hidden lg:block w-[33%]">
        <div className="sticky top-20"><RightMenue user={null} /></div>
      </div>
    </div>
  );
}

