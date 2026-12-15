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

export interface OpenAIOptions {
  readonly apiKey: string;
  readonly model?: string;
  readonly fetchFn?: typeof fetch;
}

/** "codex" agent on the OpenAI Chat Completions API (live mode only, #45). */
export class OpenAIAgentProvider implements AgentProvider {
  readonly agent = "codex" as const;
  private readonly model: string;
  private readonly fetchFn: typeof fetch;

  constructor(private readonly options: OpenAIOptions) {
    this.model = options.model ?? "gpt-5";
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
      "https://api.openai.com/v1/chat/completions",
      { authorization: `Bearer ${this.options.apiKey}` },
      {
        model: this.model,
        messages: [
          { role: "system", content: prompt.system },
          { role: "user", content: prompt.user },
        ],
      },
    )) as { choices?: { message?: { content?: string | null } }[] };
    const text = body.choices?.[0]?.message?.content;
    if (!text) {
      throw new AgentError(this.agent, "codex returned no text");
    }
    return text;
  }
}
