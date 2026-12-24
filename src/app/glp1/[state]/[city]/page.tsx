import { SITE_CARD } from "@/lib/page-metadata";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { CityPage, cityMetadata, cityStaticParams } from "@/components/nearme/CityPage";
import { parseCityListPage } from "@/lib/nearme";
import { SITE } from "@/lib/site";

// Prerender only the busiest cities (generateStaticParams); the rest render on
// first request and are then cached (ISR), keeping the long tail out of each
// deployment's build output. Unknown/ineligible slugs still 404 in CityPage.
export const dynamicParams = true;

export function generateStaticParams() {
  return cityStaticParams("glp1");
}

type Params = Promise<{ state: string; city: string }>;
type Search = Promise<{ page?: string | string[] }>;

export async function generateMetadata({ params, searchParams }: { params: Params; searchParams: Search }): Promise<Metadata> {
  const { state, city } = await params;
  const page = parseCityListPage((await searchParams).page);
  if (page == null) return {};
  const base = await cityMetadata("glp1", state, city, page);
  const title = typeof base.title === "string" ? base.title : undefined;
  const description = typeof base.description === "string" ? base.description : undefined;
  const canonical =
    typeof base.alternates?.canonical === "string" ? base.alternates.canonical : undefined;
  if (!title || !description) return base;
  const path = `/glp1/${state.toLowerCase()}/${city}`;
  return {
    ...base,
    openGraph: {
      title,
      description,
      url: `${SITE.url}${canonical ?? (page > 1 ? `${path}?page=${page}` : path)}`,
      siteName: SITE.name,
      images: [SITE_CARD],
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export default async function Page({ params, searchParams }: { params: Params; searchParams: Search }) {
  const { state, city } = await params;
  const raw = (await searchParams).page;
  const page = parseCityListPage(raw);
  if (page == null) notFound();
  if (raw === "1") redirect(`/glp1/${state.toLowerCase()}/${city}`);
  return <CityPage kind="glp1" state={state} slug={city} page={page} />;
}
