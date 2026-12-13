import type { APIRoute } from "astro";
import { profile as p } from "../data/profile";

export const prerender = true;

export const GET: APIRoute = () => {
  const resume = {
    $schema: "https://raw.githubusercontent.com/jsonresume/resume-schema/v1.0.0/schema.json",
    basics: {
      name: p.name,
      label: p.title,
      image: p.image,
      url: p.url,
      summary: `${p.summary} ${p.availability}`,
      location: { city: "Barcelona", countryCode: "ES" },
      profiles: Object.entries(p.links)
        .filter(([k]) => k !== "buildylab")
        .map(([network, url]) => ({ network, url })),
    },
    work: [
      ...p.work.map((w) => ({
        name: w.company,
        url: "url" in w ? w.url : undefined,
        position: w.role,
        startDate: w.start,
        endDate: w.end ?? undefined,
        summary: w.summary,
        highlights: [...w.highlights],
      })),
      ...p.ventures.map((v) => ({ name: v.name, url: "url" in v ? v.url : undefined, position: "Builder", startDate: v.since, summary: v.summary })),
    ],
    awards: p.hackathons.map((title) => ({ title })),
    skills: Object.entries(p.skills).map(([name, keywords]) => ({ name, keywords: [...keywords] })),
    languages: p.languages.map((language) => ({ language })),
    education: [{ institution: "Self-taught", area: p.education }],
  };
  return new Response(JSON.stringify(resume, null, 2), { headers: { "Content-Type": "application/json; charset=utf-8" } });
};
