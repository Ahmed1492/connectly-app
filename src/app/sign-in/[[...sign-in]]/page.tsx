import { SignIn } from "@clerk/nextjs";
import Logo from "@/components/Logo";

export default function Page() {
  return (
    <div className="w-full min-h-[calc(100vh-64px)] py-10 flex flex-col justify-center items-center gap-6">
      <Logo size={44} wordClassName="block" textSize="text-[30px]" />
      <SignIn />
    </div>
  );
}
