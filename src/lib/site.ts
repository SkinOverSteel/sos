export const SITE = {
  name: "Skin Over Steel",
  url: "https://skinoversteel.com",
  description: "Independent, evidence-graded education on men’s sexual and everyday health, private self-assessment tools and a directory of licensed providers.",
  tagline: "The conversation your urologist doesn’t have time for.",
} as const;

export const EDITORIAL = {
  slug: "editorial-desk",
  name: "Skin Over Steel editorial desk",
} as const;
export const editorialPath = `/authors/${EDITORIAL.slug}`;
export const editorialEntity = {
  "@type": "Organization",
  "@id": `${SITE.url}${editorialPath}#desk`,
  name: EDITORIAL.name,
  url: `${SITE.url}${editorialPath}`,
  parentOrganization: { "@id": `${SITE.url}/#org` },
};
