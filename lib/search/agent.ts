import "server-only";

import { createMCPClient, type MCPClient } from "@ai-sdk/mcp";
import { openai } from "@ai-sdk/openai";
import { isStepCount, Output, streamText } from "ai";
import { agentOutputSchema, type AgentOutput } from "./schema";
import { SEARCH_SYSTEM_PROMPT } from "./system-prompt";

/**
 * Low-cost OpenAI tiers only. OPENAI_SEARCH_MODEL may pick one of these; any
 * other value is ignored, so a misconfigured env can't switch on a costly model.
 */
const CHEAP_MODELS = ["gpt-5.4-nano", "gpt-5.4-mini", "gpt-5-nano", "gpt-5-mini"] as const;
const DEFAULT_MODEL: (typeof CHEAP_MODELS)[number] = "gpt-5.4-nano";
const INITIAL_CONTEXT_TTL_MS = 5 * 60 * 1000;
const TIMEOUT_MS = 60_000;
/** Tool calls plus the final structured-output step. */
const MAX_STEPS = 8;
const MAX_OUTPUT_TOKENS = 4000;

function pickModel(requested: string | undefined): string {
  if (!requested) return DEFAULT_MODEL;
  if ((CHEAP_MODELS as readonly string[]).includes(requested)) return requested;
  console.warn(`[search] OPENAI_SEARCH_MODEL "${requested}" is not an allowed low-cost model; using ${DEFAULT_MODEL}`);
  return DEFAULT_MODEL;
}

type Config = { mcpUrl: string; token: string; model: string };

/** Null when search isn't configured (the route answers 503). Server-only env, never NEXT_PUBLIC_. */
export function getSearchConfig(): Config | null {
  const mcpUrl = process.env.SANITY_CONTEXT_MCP_URL;
  const token = process.env.SANITY_ORGANIZATION_TOKEN;
  if (!mcpUrl || !token || !process.env.OPENAI_API_KEY) return null;
  return { mcpUrl, token, model: pickModel(process.env.OPENAI_SEARCH_MODEL) };
}

/*
 * The schema overview + Context Instructions, cached per server instance so
 * every search doesn't refetch it. The 5-minute TTL lets Instructions edits
 * (npm run context:push in studio/) reach the agent without a restart.
 */
let initialContextCache: { text: string; expires: number } | null = null;

async function getInitialContext({ mcpUrl, token }: Config): Promise<string | null> {
  if (initialContextCache && initialContextCache.expires > Date.now()) return initialContextCache.text;

  const url = new URL(mcpUrl);
  url.pathname = `${url.pathname.replace(/\/$/, "")}/initial-context`;
  try {
    const response = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) {
      console.error(`[search] initial context: HTTP ${response.status}`);
      return null;
    }
    const text = await response.text();
    initialContextCache = { text, expires: Date.now() + INITIAL_CONTEXT_TTL_MS };
    return text;
  } catch (error) {
    console.error("[search] initial context failed", error);
    return null;
  }
}

/** A learner-facing progress line for a GROQ query the agent is about to run. */
function describeQuery(input: unknown): string {
  const query =
    typeof input === "object" && input !== null && "query" in input ? String(input.query) : "";
  if (/chunks/.test(query)) return "Searching video transcripts…";
  if (/chapters|"video"/.test(query)) return "Checking video chapters…";
  return "Searching lessons…";
}

/**
 * Runs the search agent: the model writes GROQ through the Context MCP tools
 * and returns picks (lesson ids and matched seconds) as structured output.
 * The picks are unverified; `hydrateResults` checks them against Sanity.
 */
export async function runSearchAgent(
  query: string,
  config: Config,
  {
    signal,
    onStatus,
  }: { signal: AbortSignal; onStatus: (message: string) => void },
): Promise<AgentOutput> {
  let mcpClient: MCPClient | undefined;
  try {
    const [client, initialContext] = await Promise.all([
      createMCPClient({
        transport: {
          type: "http",
          url: config.mcpUrl,
          headers: { Authorization: `Bearer ${config.token}` },
          redirect: "error",
        },
      }),
      getInitialContext(config),
    ]);
    mcpClient = client;

    const tools = await client.tools();
    // The model must always have the schema: drop the tool only when it is inlined below.
    if (initialContext) delete tools.initial_context;

    const result = streamText({
      model: openai(config.model),
      instructions: initialContext
        ? `${SEARCH_SYSTEM_PROMPT}\n\n# Data reference\n\n${initialContext}`
        : SEARCH_SYSTEM_PROMPT,
      // The learner's text is only ever the user message, never part of the instructions.
      prompt: query,
      tools,
      output: Output.object({ schema: agentOutputSchema }),
      stopWhen: isStepCount(MAX_STEPS),
      maxOutputTokens: MAX_OUTPUT_TOKENS,
      providerOptions: { openai: { reasoningEffort: "low" } },
      abortSignal: AbortSignal.any([signal, AbortSignal.timeout(TIMEOUT_MS)]),
    });

    for await (const part of result.stream) {
      if (part.type === "tool-call") onStatus(describeQuery(part.input));
      if (part.type === "error") throw part.error;
    }

    return await result.output;
  } finally {
    await mcpClient?.close().catch(() => {});
  }
}
