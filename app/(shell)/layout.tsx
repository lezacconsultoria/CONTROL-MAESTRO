import { Suspense } from "react";
import Sidebar from "@/components/Sidebar";
import SelectorPerfil from "@/components/SelectorPerfil";

export const instant = false;

export default function ShellLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen">
      <Sidebar
        selectorPerfil={
          <Suspense fallback={<div className="mb-5 h-[50px]" />}>
            <SelectorPerfil />
          </Suspense>
        }
      />
      <main className="flex-1 overflow-x-hidden p-8">{children}</main>
    </div>
  );
}
