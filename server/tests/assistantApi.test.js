import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { createApp } from "../app.js";
import { createOpenAiAssistantProvider } from "../services/openAiAssistant.js";

const config = {
  jwtSecret: "test-secret-that-is-long-enough-to-pass-config",
  tokenTtl: "15m",
  corsOrigin: "http://localhost:5173",
};

async function startServer(assistantProvider) {
  const server = createServer(createApp(config, { assistantProvider }));
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  return { server, port: server.address().port };
}

async function stopServer(server) {
  await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
}

test("assistant endpoint returns a localized response and rejects unsupported languages", async () => {
  let received;
  const { server, port } = await startServer({
    async reply(request) {
      received = request;
      return "నమస్కారం";
    },
  });

  try {
    const response = await fetch(`http://127.0.0.1:${port}/api/assistant/chat`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        language: "te",
        messages: [{ role: "user", content: "నమస్కారం" }],
      }),
    });
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { reply: "నమస్కారం" });
    assert.equal(received.language, "te");

    const invalidLanguage = await fetch(`http://127.0.0.1:${port}/api/assistant/chat`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ language: "fr", messages: [{ role: "user", content: "Hello" }] }),
    });
    assert.equal(invalidLanguage.status, 400);
  } finally {
    await stopServer(server);
  }
});

test("assistant endpoint rejects invalid history and reports missing provider configuration", async () => {
  const { server, port } = await startServer(createOpenAiAssistantProvider({ apiKey: "" }));

  try {
    const invalidHistory = await fetch(`http://127.0.0.1:${port}/api/assistant/chat`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ language: "en", messages: [{ role: "assistant", content: "Hi" }] }),
    });
    assert.equal(invalidHistory.status, 400);

    const unconfigured = await fetch(`http://127.0.0.1:${port}/api/assistant/chat`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ language: "en", messages: [{ role: "user", content: "Hello" }] }),
    });
    assert.equal(unconfigured.status, 503);
    assert.match((await unconfigured.json()).error, /OPENAI_API_KEY/);
  } finally {
    await stopServer(server);
  }
});

test("OpenAI provider keeps its key server-side and requests replies in the selected language", async () => {
  let requestOptions;
  const provider = createOpenAiAssistantProvider({
    apiKey: "test-key-not-a-real-secret",
    model: "test-model",
    fetchImpl: async (_url, options) => {
      requestOptions = options;
      return {
        ok: true,
        json: async () => ({ choices: [{ message: { content: "नमस्ते" } }] }),
      };
    },
  });

  const reply = await provider.reply({
    language: "hi",
    messages: [{ role: "user", content: "नमस्ते" }],
  });
  assert.equal(reply, "नमस्ते");
  assert.equal(requestOptions.headers.Authorization, "Bearer test-key-not-a-real-secret");
  assert.equal(JSON.parse(requestOptions.body).messages[0].content.includes("Hindi"), true);
});
