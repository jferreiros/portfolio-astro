import type { APIRoute } from "astro";
import { profile as p } from "../data/profile";

export const prerender = false;

const SUPPORTED = ["2025-06-18", "2025-03-26", "2024-11-05"];
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Accept, Mcp-Protocol-Version, Mcp-Session-Id",
};

const tools = [
  { name: "get_profile", description: `Who ${p.name} is: title, location, summary, availability and links.`, handler: () => ({ name: p.name, title: p.title, location: p.location, summary: p.summary, availability: p.availability, links: p.links }) },
  { name: "get_experience", description: "Work history with roles, dates, summaries and highlights.", handler: () => p.work },
  { name: "list_ventures", description: "Current ventures and side projects with links.", handler: () => p.ventures },
  { name: "get_story", description: "Entrepreneurial background, hackathons and education.", handler: () => ({ story: p.story, hackathons: p.hackathons, education: p.education }) },
  { name: "get_skills", description: "Technical skills grouped by area.", handler: () => p.skills },
  { name: "how_to_contact", description: "How to reach him and what kind of conversations he is open to.", handler: () => ({ availability: p.availability, website: p.url, linkedin: p.links.linkedin, x: p.links.x, resume: `${p.url}/resume.json` }) },
] as const;

type RpcRequest = { jsonrpc: "2.0"; id?: string | number | null; method: string; params?: Record<string, unknown> };

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", ...CORS } });

const result = (id: RpcRequest["id"], value: unknown) => ({ jsonrpc: "2.0", id, result: value });
const error = (id: RpcRequest["id"], code: number, message: string) => ({ jsonrpc: "2.0", id: id ?? null, error: { code, message } });

function handle(req: RpcRequest) {
  switch (req.method) {
    case "initialize": {
      const asked = String(req.params?.protocolVersion ?? "");
      return result(req.id, {
        protocolVersion: SUPPORTED.includes(asked) ? asked : SUPPORTED[0],
        capabilities: { tools: { listChanged: false } },
        serverInfo: { name: "jferreiros", title: `${p.name} · portfolio`, version: "1.0.0" },
        instructions: `Read-only facts about ${p.name}, ${p.title}. Use the tools to answer questions about his work, ventures, skills and how to contact him.`,
      });
    }
    case "ping":
      return result(req.id, {});
    case "tools/list":
      return result(req.id, {
        tools: tools.map(({ name, description }) => ({ name, description, inputSchema: { type: "object", properties: {}, additionalProperties: false }, annotations: { readOnlyHint: true } })),
      });
    case "tools/call": {
      const tool = tools.find((t) => t.name === req.params?.name);
      if (!tool) return error(req.id, -32602, `Unknown tool: ${String(req.params?.name)}`);
      const data = tool.handler();
      return result(req.id, { content: [{ type: "text", text: JSON.stringify(data, null, 2) }], structuredContent: Array.isArray(data) ? { items: data } : data });
    }
    default:
      return error(req.id, -32601, `Method not found: ${req.method}`);
  }
}

export const OPTIONS: APIRoute = () => new Response(null, { status: 204, headers: CORS });

export const GET: APIRoute = () => new Response("Method Not Allowed. POST JSON-RPC to this endpoint.", { status: 405, headers: { Allow: "POST, OPTIONS", ...CORS } });

export const POST: APIRoute = async ({ request }) => {
  let body: RpcRequest | RpcRequest[];
  try {
    body = await request.json();
  } catch {
    return json(error(null, -32700, "Parse error"), 400);
  }
  const requests = Array.isArray(body) ? body : [body];
  const responses = requests.filter((r) => r.id !== undefined && r.id !== null).map(handle);
  if (responses.length === 0) return new Response(null, { status: 202, headers: CORS });
  return json(Array.isArray(body) ? responses : responses[0]);
};
