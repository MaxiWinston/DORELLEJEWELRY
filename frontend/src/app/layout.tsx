import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Providers } from "../components/ui/Providers";
import "../styles/globals.css";

export const metadata: Metadata = {
  title: "DORÉLLE — Fine Jewellery Atelier",
  description:
    "Contemporary jewellery with nationwide delivery in Ghana.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;500;600&family=Plus+Jakarta+Sans:wght@400;500;600&family=Poppins:wght@400;500;600;700&family=Montserrat:wght@400;500;600;700&display=swap" />
      </head>
      <body className="min-h-dvh bg-white text-espresso">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
