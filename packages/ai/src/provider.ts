// LLM 프로바이더 추상화.
// 개발: Ollama(로컬 소형 모델) → 맥스튜디오: Ollama(대형 모델) → 서비스: vLLM(DGX Spark) / 클라우드 API
// 설정값(AI_PROVIDER, *_BASE_URL, *_MODEL)만 바꿔 갈아끼운다.

export type ChatMessage = { role: "system" | "user" | "assistant"; content: string };

/** Ollama chat 응답 통계. 측정용. */
export type ChatStats = {
  promptEvalCount?: number;
  evalCount?: number;
  promptEvalDurationMs?: number;
  evalDurationMs?: number;
  totalDurationMs?: number;
  loadDurationMs?: number;
};

export type ChatResult = {
  content: string;
  doneReason?: string | null;
  stats?: ChatStats | null;
};

/** 스트림 한 조각. 마지막에 doneReason이 올 수 있다. */
export type ChatStreamChunk = {
  delta: string;
  doneReason?: string | null;
};

export interface LlmProvider {
  readonly name: string;
  chat(messages: ChatMessage[], opts?: { temperature?: number; maxTokens?: number }): Promise<ChatResult>;
  chatStream?(messages: ChatMessage[], opts?: { temperature?: number; signal?: AbortSignal; maxTokens?: number }): AsyncIterable<ChatStreamChunk>;
  embed(texts: string[]): Promise<number[][]>;
}
