import type { Metadata } from "next";
import "./globals.css";
import Script from "next/script";

const TITLE_EN =
  "Service Engine · The Nature of Serving the People, Public Systems, Collective Welfare & Civilizational Coordination";
const TITLE_ZH = "服务引擎 · 为人民服务、公共系统、集体福祉与文明协调的本质";
const DESC =
  "A civilization-scale, bilingual exploration of public service — not as slogan or charity, but as the operational logic of large societies: the systems that turn distributed human labor into the infrastructure, institutions, and coordination that sustain billions. From tribal mutual aid and irrigation civilizations to imperial bureaucracy, welfare states, smart cities, and AI-assisted planetary governance.";

export const metadata: Metadata = {
  metadataBase: new URL("https://service-engine.psyverse.fun"),
  title: `${TITLE_EN} | ${TITLE_ZH}`,
  description: DESC,
  keywords: [
    "public service", "serving the people", "governance", "state capacity", "bureaucracy",
    "public goods", "infrastructure", "social infrastructure", "collective welfare", "welfare state",
    "public administration", "institutions", "legitimacy", "social trust", "social stability",
    "coordination", "civilization", "logistics", "public health", "education systems",
    "irrigation civilizations", "mutual aid", "taxation", "disaster response", "civilizational resilience",
    "digital governance", "digital public infrastructure", "smart cities", "algorithmic governance",
    "AI governance", "AI public systems", "planetary governance", "global coordination",
    "systems engineering", "political economy", "social coordination", "civilizational stability",
    "为人民服务", "公共服务", "治理", "国家能力", "官僚制", "公共物品", "基础设施", "社会基础设施",
    "集体福祉", "福利国家", "公共行政", "制度", "合法性", "社会信任", "社会稳定", "协调", "文明",
    "物流", "公共卫生", "教育系统", "灌溉文明", "互助", "税收", "灾害响应", "文明韧性",
    "数字治理", "数字公共基础设施", "智慧城市", "算法治理", "人工智能治理", "行星级治理",
    "全球协调", "系统工程", "政治经济学", "社会协调", "文明稳定",
  ],
  authors: [{ name: "Gewenbo", url: "https://psyverse.fun" }],
  alternates: { canonical: "/", languages: { en: "/", "zh-CN": "/", "x-default": "/" } },
  openGraph: {
    images: [{ url: "/opengraph-image.png", width: 1200, height: 630, alt: "Service Engine · 服务引擎 — Serving the People as Civilizational Coordination" }],
    title: TITLE_EN,
    description:
      "From mutual aid to AI-assisted planetary governance. A bilingual atlas of public service — infrastructure, bureaucracy, welfare, trust, digital governance, disaster resilience, and the civilization-scale coordination that turns individual labor into systems serving billions.",
    url: "https://service-engine.psyverse.fun/",
    siteName: "Psyverse",
    type: "website",
    locale: "en_US",
    alternateLocale: ["zh_CN"],
  },
  twitter: {
    images: ["/twitter-image.png"],
    card: "summary_large_image",
    title: TITLE_EN,
    description: "Serving the people is not merely a slogan. It is one of civilization's core operational principles — the transformation of countless individual actions into systems that sustain collective survival. A bilingual exploration of public service as coordination technology.",
  },
  robots: { index: true, follow: true },
  other: { "theme-color": "#070b15" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400;12..96,500;12..96,600;12..96,700;12..96,800&family=Spectral:ital,wght@0,300;0,400;0,500;0,600;1,400&family=JetBrains+Mono:wght@300;400;500&family=Noto+Sans+SC:wght@400;500;700&display=swap"
          rel="stylesheet"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebSite",
              name: TITLE_EN,
              alternateName: TITLE_ZH,
              description: DESC,
              url: "https://service-engine.psyverse.fun/",
              inLanguage: ["en", "zh-CN"],
              author: { "@type": "Person", name: "Gewenbo", url: "https://psyverse.fun/" },
              publisher: { "@type": "Organization", name: "Psyverse", url: "https://psyverse.fun/" },
            }),
          }}
        />
      </head>
      <body className="bg-ink-950 text-ghost-100 antialiased">
        {children}
        <Script src="https://analytics-dashboard-two-blue.vercel.app/tracker.js" strategy="afterInteractive" />
      </body>
    </html>
  );
}
