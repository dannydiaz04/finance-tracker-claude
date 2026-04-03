"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Bell } from "lucide-react";

export function Header() {
  const { data: session } = useSession();
  const [dateStr, setDateStr] = useState("");

  useEffect(() => {
    setDateStr(
      new Date().toLocaleDateString("en-US", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    );
  }, []);

  const initials = session?.user?.name
    ?.split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase() ?? "U";

  return (
    <header className="h-14 flex items-center justify-between px-6 border-b border-white/[0.06] bg-[#08080d]/60 backdrop-blur-xl">
      <div className="flex items-center gap-4">
        <h2 className="text-sm font-medium text-zinc-400">
          {dateStr}
        </h2>
      </div>

      <div className="flex items-center gap-4">
        <button className="relative p-2 rounded-lg text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.05] transition-colors cursor-pointer">
          <Bell className="w-[18px] h-[18px]" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-flux-red" />
        </button>

        <div className="flex items-center gap-3">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-medium text-zinc-200">
              {session?.user?.name ?? "User"}
            </p>
            <p className="text-xs text-zinc-500">
              {session?.user?.email ?? ""}
            </p>
          </div>
          <Avatar className="w-8 h-8 border border-white/10">
            <AvatarImage src={session?.user?.image ?? undefined} />
            <AvatarFallback className="bg-flux-cyan/10 text-flux-cyan text-xs font-mono">
              {initials}
            </AvatarFallback>
          </Avatar>
        </div>
      </div>
    </header>
  );
}
