/**
 * Task runner agent - TypeScript example.
 *
 * Listens for intents via SSE, runs ML training pipelines,
 * resumes with training results.
 *
 * Usage:
 *   export AXME_API_KEY="<agent-key>"
 *   npx tsx agent.ts
 */

import { AxmeClient } from "@axme/axme";

const AGENT_ADDRESS = "hatchet-alt-runner-demo";

async function handleIntent(client: AxmeClient, intentId: string) {
  const intentData = await client.getIntent(intentId);
  const intent = intentData.intent ?? intentData;
  let payload = intent.payload ?? {};
  if (payload.parent_payload) {
    payload = payload.parent_payload;
  }

  const taskId = payload.task_id ?? "unknown";
  const taskType = payload.task_type ?? "unknown";
  const model = payload.model ?? "unknown";
  const dataset = payload.dataset ?? "unknown";
  const epochs = payload.epochs ?? 10;

  console.log(`  Task ID: ${taskId}`);
  console.log(`  Type: ${taskType}`);
  console.log(`  Model: ${model}`);
  console.log(`  Dataset: ${dataset}`);

  // Step 1: Load dataset
  console.log(`  [1/4] Loading dataset ${dataset}...`);
  await new Promise((r) => setTimeout(r, 1000));

  // Step 2: Initialize model
  console.log(`  [2/4] Initializing model ${model}...`);
  await new Promise((r) => setTimeout(r, 1000));

  // Step 3: Train
  console.log(`  [3/4] Training for ${epochs} epochs...`);
  await new Promise((r) => setTimeout(r, 2000));

  // Step 4: Save artifacts
  console.log(`  [4/4] Saving model artifacts...`);
  await new Promise((r) => setTimeout(r, 1000));

  const result = {
    action: "complete",
    task_id: taskId,
    model_accuracy: 0.9847,
    training_time: "4m32s",
    artifacts_url: `https://storage.example.com/models/${model}/latest`,
    completed_at: new Date().toISOString(),
  };

  await client.resumeIntent(intentId, result, { ownerAgent: AGENT_ADDRESS });
  console.log(`  Training complete. Accuracy: ${result.model_accuracy}`);
  console.log(`  Artifacts: ${result.artifacts_url}`);
}

async function main() {
  const apiKey = process.env.AXME_API_KEY;
  if (!apiKey) {
    console.error("Error: AXME_API_KEY not set.");
    process.exit(1);
  }

  const client = new AxmeClient({ apiKey });

  console.log(`Agent listening on ${AGENT_ADDRESS}...`);
  console.log("Waiting for intents (Ctrl+C to stop)\n");

  for await (const delivery of client.listen(AGENT_ADDRESS)) {
    const intentId = delivery.intent_id;
    const status = delivery.status;

    if (!intentId) continue;

    if (["DELIVERED", "CREATED", "IN_PROGRESS"].includes(status)) {
      console.log(`[${status}] Intent received: ${intentId}`);
      try {
        await handleIntent(client, intentId);
      } catch (e) {
        console.error(`  Error processing intent: ${e}`);
      }
    }
  }
}

main().catch(console.error);
