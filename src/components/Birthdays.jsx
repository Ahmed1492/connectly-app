import Image from "next/image";
import Icon from "@/components/Icon";

export default function BirthDays() {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
      <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Birthdays</p>
      <div className="flex justify-between items-center">
        <div className="flex gap-2 items-center">
          <Image
            src="https://images.pexels.com/photos/29822694/pexels-photo-29822694/free-photo-of-stylish-man-posing-outdoors-in-kaduna.jpeg?auto=compress&cs=tinysrgb&w=600&lazy=load"
            alt=""
            className="w-9 h-9 rounded-full object-cover ring-2 ring-blue-100"
            width={36}
            height={36}
          />
          <div className="flex flex-col">
            <span className="font-semibold text-gray-800 text-sm">Ahmed</span>
            <span className="text-gray-500 text-xs">Today</span>
          </div>
        </div>
        <button className="bg-blue-600 hover:bg-blue-700 py-1.5 px-3 text-white rounded-lg text-xs font-semibold transition-colors">
          Celebrate
        </button>
      </div>
      <div className="bg-gray-50 border border-gray-200 rounded-xl flex gap-3 mt-4 items-center p-3">
        <div className="w-10 h-10 flex items-center justify-center bg-white border border-gray-200 text-gray-600 rounded-xl flex-shrink-0">
          <Icon name="gift" size={18} />
        </div>
        <div className="flex flex-col gap-0.5">
          <span className="font-semibold text-gray-800 text-sm">Upcoming Birthdays</span>
          <span className="text-gray-500 text-xs">16 friends have upcoming birthdays</span>
        </div>
      </div>
    </div>
  );
}
