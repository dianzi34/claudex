import type { AgentProviders } from "@/domain/ports";
import { AnthropicAgentProvider } from "@/infra/agents/anthropic-provider";
import { OpenAIAgentProvider } from "@/infra/agents/openai-provider";
import { DemoAgentProvider } from "@/infra/fakes/demo-agent-provider";

/**
 * Picks each agent's provider (#45). Demo unless APP_MODE=live; in live mode
 * an agent uses its real provider only when its key is set. Keys are read
 * here on the server and never leave this module.
 */
export function selectAgentProviders(
  env: Readonly<Record<string, string | undefined>>,
): AgentProviders {
  const live = env.APP_MODE === "live";
  return {
    claude:
      live && env.ANTHROPIC_API_KEY
        ? new AnthropicAgentProvider({
            apiKey: env.ANTHROPIC_API_KEY,
            model: env.ANTHROPIC_MODEL || undefined,
          })
        : new DemoAgentProvider("claude"),
    codex:
      live && env.OPENAI_API_KEY
        ? new OpenAIAgentProvider({
            apiKey: env.OPENAI_API_KEY,
            model: env.OPENAI_MODEL || undefined,
          })
        : new DemoAgentProvider("codex"),
  };
}
