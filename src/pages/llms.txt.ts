import type { APIRoute } from "astro";
import { profile as p } from "../data/profile";

export const prerender = true;

export const GET: APIRoute = () => {
  const lines = [
    `# ${p.name}`,
    "",
    `> ${p.title} in ${p.location}. ${p.summary}`,
    "",
    p.availability,
    "",
    "## Work",
    ...p.work.map((w) => `- ${w.role}, ${w.company} (${w.start} to ${w.end ?? "present"}): ${w.summary}${w.highlights.length ? " " + w.highlights.join(" ") : ""}`),
    "",
    "## Ventures",
    ...p.ventures.map((v) => `- ${v.name}${"url" in v && v.url ? ` (${v.url})` : ""}: ${v.summary}`),
    "",
    "## Story",
    ...p.story.map((s) => `- ${s}`),
    "",
    "## Hackathons",
    ...p.hackathons.map((h) => `- ${h}`),
    "",
    "## Skills",
    ...Object.entries(p.skills).map(([k, v]) => `- ${k}: ${v.join(", ")}`),
    "",
    "## Contact and machine-readable data",
    `- Website: ${p.url}`,
    ...Object.entries(p.links).map(([k, v]) => `- ${k}: ${v}`),
    `- Structured resume (JSON Resume): ${p.url}/resume.json`,
    `- MCP server (Streamable HTTP, read-only): ${p.url}/mcp`,
  ];
  return new Response(lines.join("\n") + "\n", { headers: { "Content-Type": "text/plain; charset=utf-8" } });
};
