/*!
 * Espacio — © Sebastián Tipán · Sebas Dev
 */
import type { Metadata } from "next";
import { Geist_Mono, Inter, Plus_Jakarta_Sans } from "next/font/google";
import { Providers } from "@/components/providers";
import { AppBackdrop } from "@/components/brand/glass";
import { BRAND } from "@/lib/brand";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const jakarta = Plus_Jakarta_Sans({ variable: "--font-jakarta", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: BRAND.name, template: `%s · ${BRAND.name}` },
  description: BRAND.tagline,
  authors: [{ name: `${BRAND.author} · ${BRAND.studio}` }],
  creator: BRAND.studio,
  applicationName: BRAND.name,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" suppressHydrationWarning className={`${inter.variable} ${jakarta.variable} ${geistMono.variable}`}>
      <body>
        <AppBackdrop />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
