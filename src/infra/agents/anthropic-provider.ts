import type {
  AgentProvider,
  ItemVerdict,
  ReviewInput,
  WriteInput,
} from "@/domain/ports";
import { AgentError } from "@/domain/ports";
import {
  parseVerdicts,
  postJson,
  reviewPrompt,
  writePrompt,
} from "@/infra/agents/prompts";

export interface AnthropicOptions {
  readonly apiKey: string;
  readonly model?: string;
  readonly fetchFn?: typeof fetch;
}

/** "claude" agent on the Anthropic Messages API (live mode only, #45). */
export class AnthropicAgentProvider implements AgentProvider {
  readonly agent = "claude" as const;
  private readonly model: string;
  private readonly fetchFn: typeof fetch;

  constructor(private readonly options: AnthropicOptions) {
    this.model = options.model ?? "claude-sonnet-5-5";
    this.fetchFn = options.fetchFn ?? fetch;
  }

  async write(input: WriteInput): Promise<{ readonly content: string }> {
    return { content: await this.complete(writePrompt(input)) };
  }

  async review(
    input: ReviewInput,
  ): Promise<{ readonly verdicts: readonly ItemVerdict[] }> {
    const text = await this.complete(reviewPrompt(input));
    return { verdicts: parseVerdicts(text, this.agent) };
  }

  private async complete(prompt: {
    system: string;
    user: string;
  }): Promise<string> {
    const body = (await postJson(
      this.agent,
      this.fetchFn,
      "https://api.anthropic.com/v1/messages",
      { "x-api-key": this.options.apiKey, "anthropic-version": "2023-06-01" },
      {
        model: this.model,
        max_tokens: 4096,
        system: prompt.system,
        messages: [{ role: "user", content: prompt.user }],
      },
    )) as { content?: { type?: string; text?: string }[] };
    const text = body.content?.find((block) => block.type === "text")?.text;
    if (!text) {
      throw new AgentError(this.agent, "claude returned no text");
    }
    return text;
  }
}
