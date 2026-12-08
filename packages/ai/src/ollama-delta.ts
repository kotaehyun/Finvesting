/** Ollama `/api/chat` 스트림 한 줄에서 이번 토큰과 종료 사유를 꺼낸다. 빈 줄은 빈 delta. */
export function ollamaChatDelta(line: string): { delta: string; doneReason?: string | null } {
  if (!line.trim()) return { delta: "" };
  const parsed = JSON.parse(line) as {
    message?: { content?: string };
    done?: boolean;
    done_reason?: string | null;
  };
  const delta = parsed.message?.content ?? "";
  if (parsed.done && parsed.done_reason != null) {
    return { delta, doneReason: parsed.done_reason };
  }
  return { delta };
}
