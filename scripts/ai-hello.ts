// One tiny real Gemini call through the provider interface, to prove the adapter works end to end.
// It costs a fraction of a cent. Usage: npm run ai:hello
import { z } from "zod";
import { getTextProvider } from "../src/lib/ai";

async function main() {
  const provider = getTextProvider();
  const health = await provider.healthCheck();
  console.log("Health:", health.detail);

  const result = await provider.generateStructured({
    operation: "hello",
    systemPrompt: "You are a concise assistant. Reply with JSON only.",
    userContent: 'Return {"greeting": "<one short friendly sentence about a magical apartment society>"}.',
    schema: z.object({ greeting: z.string().min(1) }),
    temperature: 0.7,
    maxOutputTokens: 1024,
  });

  console.log("Greeting:", result.data.greeting);
  console.log(
    `Model ${result.model}, ${result.inputTokens ?? "?"} in / ${result.outputTokens ?? "?"} out tokens, ${result.latencyMs} ms, attempts ${result.attempts}`,
  );
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("ai:hello failed:", error instanceof Error ? `${error.name}: ${error.message}` : error);
    process.exit(1);
  });
