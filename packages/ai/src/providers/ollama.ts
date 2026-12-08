import type { ChatMessage, LlmProvider } from "../provider";
import { ollamaChatDelta } from "../ollama-delta";

function envThinkOn(): boolean {
  return (process.env.OLLAMA_THINK ?? "false").trim().toLowerCase() === "true";
}

export class OllamaProvider implements LlmProvider {
  readonly name = "ollama";
  constructor(
    private baseUrl = process.env.OLLAMA_BASE_URL ?? "http://localhost:11434",
    private model = process.env.OLLAMA_MODEL ?? "gemma4:31b",
    private embedModel = process.env.OLLAMA_EMBED_MODEL ?? "nomic-embed-text",
    private think = envThinkOn(),
  ) {}

  private chatBody(
    messages: ChatMessage[],
    stream: boolean,
    opts?: { temperature?: number; maxTokens?: number },
  ) {
    const options: Record<string, number> = { temperature: opts?.temperature ?? 0.2 };
    if (opts?.maxTokens != null && opts.maxTokens > 0) {
      options.num_predict = opts.maxTokens;
    }
    return JSON.stringify({
      model: this.model,
      messages,
      stream,
      think: this.think,
      options,
    });
  }

  /** 직전에 끝난 chat 호출의 Ollama 통계. 측정용. */
  lastChatStats: {
    promptEvalCount?: number;
    evalCount?: number;
    promptEvalDurationMs?: number;
    evalDurationMs?: number;
    totalDurationMs?: number;
    loadDurationMs?: number;
  } | null = null;

  async chat(messages: ChatMessage[], opts?: { temperature?: number; maxTokens?: number }) {
    const res = await fetch(`${this.baseUrl}/api/chat`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: this.chatBody(messages, false, opts),
    });
    if (!res.ok) throw new Error(`ollama chat failed: ${res.status}`);
    const json = (await res.json()) as {
      message: { content: string };
      prompt_eval_count?: number;
      eval_count?: number;
      prompt_eval_duration?: number;
      eval_duration?: number;
      total_duration?: number;
      load_duration?: number;
    };
    this.lastChatStats = {
      promptEvalCount: json.prompt_eval_count,
      evalCount: json.eval_count,
      promptEvalDurationMs: json.prompt_eval_duration != null ? Math.round(json.prompt_eval_duration / 1e6) : undefined,
      evalDurationMs: json.eval_duration != null ? Math.round(json.eval_duration / 1e6) : undefined,
      totalDurationMs: json.total_duration != null ? Math.round(json.total_duration / 1e6) : undefined,
      loadDurationMs: json.load_duration != null ? Math.round(json.load_duration / 1e6) : undefined,
    };
    return json.message.content;
  }

  async *chatStream(messages: ChatMessage[], opts?: { temperature?: number; signal?: AbortSignal; maxTokens?: number }) {
    const res = await fetch(`${this.baseUrl}/api/chat`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: this.chatBody(messages, true, opts),
      signal: opts?.signal,
    });
    if (!res.ok || !res.body) throw new Error(`ollama stream failed: ${res.status}`);
    const reader = res.body.getReader();
    const dec = new TextDecoder();
    let buf = "";
    const take = (block: string, flush: boolean) => {
      const lines = block.split("\n");
      const rest = flush ? "" : (lines.pop() ?? "");
      const deltas: string[] = [];
      for (const line of lines) {
        const content = ollamaChatDelta(line);
        if (content) deltas.push(content);
      }
      return { deltas, rest };
    };
    try {
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        const step = take(buf, false);
        buf = step.rest;
        for (const delta of step.deltas) yield delta;
      }
      buf += dec.decode();
      for (const delta of take(buf, true).deltas) yield delta;
    } finally {
      reader.releaseLock();
    }
  }

  async embed(texts: string[]) {
    const res = await fetch(`${this.baseUrl}/api/embed`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ model: this.embedModel, input: texts }),
    });
    if (!res.ok) throw new Error(`ollama embed failed: ${res.status}`);
    const json = (await res.json()) as { embeddings: number[][] };
    return json.embeddings;
  }
}
