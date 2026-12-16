import type { Metadata } from "next";
import { CityPage, cityMetadata, cityStaticParams } from "@/components/nearme/CityPage";
import { SITE } from "@/lib/site";

// Prerender only the busiest cities (generateStaticParams); the rest render on
// first request and are then cached (ISR), keeping the long tail out of each
// deployment's build output. Unknown/ineligible slugs still 404 in CityPage.
export const dynamicParams = true;

export function generateStaticParams() {
  return cityStaticParams("glp1");
}

type Params = Promise<{ state: string; city: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { state, city } = await params;
  const base = await cityMetadata("glp1", state, city);
  const title = typeof base.title === "string" ? base.title : undefined;
  const description = typeof base.description === "string" ? base.description : undefined;
  const canonical =
    typeof base.alternates?.canonical === "string" ? base.alternates.canonical : undefined;
  if (!title || !description || !canonical) return base;
  return {
    ...base,
    openGraph: {
      title,
      description,
      url: `${SITE.url}${canonical}`,
      siteName: SITE.name,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export default async function Page({ params }: { params: Params }) {
  const { state, city } = await params;
  return <CityPage kind="glp1" state={state} slug={city} />;
}
