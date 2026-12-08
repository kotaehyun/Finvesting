import assert from "node:assert/strict";
import { test } from "node:test";
import { ollamaChatDelta } from "./ollama-delta.ts";

test("ollama 스트림 한 줄은 토큰만 꺼낸다", () => {
  assert.deepEqual(ollamaChatDelta(""), { delta: "" });
  assert.deepEqual(ollamaChatDelta('{"message":{"content":"안"}}'), { delta: "안" });
  assert.deepEqual(ollamaChatDelta('{"done":false,"message":{"content":""}}'), { delta: "" });
});

test("마지막 청크의 done_reason을 넘긴다", () => {
  assert.deepEqual(
    ollamaChatDelta('{"done":true,"done_reason":"length","message":{"content":""}}'),
    { delta: "", doneReason: "length" },
  );
});
