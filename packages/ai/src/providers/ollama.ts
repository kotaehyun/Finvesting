import type { ChatMessage, ChatResult, ChatStats, ChatStreamChunk, LlmProvider } from "../provider";
import { ollamaChatDelta } from "../ollama-delta";

function envThinkOn(): boolean {
  return (process.env.OLLAMA_THINK ?? "false").trim().toLowerCase() === "true";
}

function toStats(json: {
  prompt_eval_count?: number;
  eval_count?: number;
  prompt_eval_duration?: number;
  eval_duration?: number;
  total_duration?: number;
  load_duration?: number;
}): ChatStats {
  return {
    promptEvalCount: json.prompt_eval_count,
    evalCount: json.eval_count,
    promptEvalDurationMs: json.prompt_eval_duration != null ? Math.round(json.prompt_eval_duration / 1e6) : undefined,
    evalDurationMs: json.eval_duration != null ? Math.round(json.eval_duration / 1e6) : undefined,
    totalDurationMs: json.total_duration != null ? Math.round(json.total_duration / 1e6) : undefined,
    loadDurationMs: json.load_duration != null ? Math.round(json.load_duration / 1e6) : undefined,
  };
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

  async chat(messages: ChatMessage[], opts?: { temperature?: number; maxTokens?: number }): Promise<ChatResult> {
    const res = await fetch(`${this.baseUrl}/api/chat`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: this.chatBody(messages, false, opts),
    });
    if (!res.ok) throw new Error(`ollama chat failed: ${res.status}`);
    const json = (await res.json()) as {
      message: { content: string };
      done_reason?: string | null;
      prompt_eval_count?: number;
      eval_count?: number;
      prompt_eval_duration?: number;
      eval_duration?: number;
      total_duration?: number;
      load_duration?: number;
    };
    return {
      content: json.message.content,
      doneReason: json.done_reason ?? null,
      stats: toStats(json),
    };
  }

  async *chatStream(
    messages: ChatMessage[],
    opts?: { temperature?: number; signal?: AbortSignal; maxTokens?: number },
  ): AsyncIterable<ChatStreamChunk> {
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
      const chunks: ChatStreamChunk[] = [];
      for (const line of lines) {
        const parsed = ollamaChatDelta(line);
        if (parsed.delta || parsed.doneReason != null) chunks.push(parsed);
      }
      return { chunks, rest };
    };
    try {
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        const step = take(buf, false);
        buf = step.rest;
        for (const chunk of step.chunks) yield chunk;
      }
      buf += dec.decode();
      for (const chunk of take(buf, true).chunks) yield chunk;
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
