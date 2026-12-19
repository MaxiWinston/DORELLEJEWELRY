import type { ReactNode } from "react";
import { AnnouncementBar } from "../../components/store/AnnouncementBar";
import { Footer } from "../../components/store/Footer";
import { Header } from "../../components/store/Header";

export default function StoreLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-white text-espresso">
      <AnnouncementBar />
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
