/**
 * Hatchet alternative - submit an ML training pipeline with durable delivery.
 *
 * Hatchet needs workers, task queues, and workflow engine infrastructure.
 * AXME needs one intent.
 *
 * Usage:
 *   npm install @axme/axme
 *   export AXME_API_KEY="your-key"
 *   npx tsx main.ts
 */

import { AxmeClient } from "@axme/axme";

async function main() {
  const client = new AxmeClient({ apiKey: process.env.AXME_API_KEY! });

  // Submit an ML training task - replaces Hatchet worker + task queue + workflow
  const intentId = await client.sendIntent({
    intentType: "intent.tasks.run.v1",
    toAgent: "agent://myorg/production/task-runner",
    payload: {
      taskId: "TASK-2026-5567",
      taskType: "ml_training_pipeline",
      model: "fraud-detector-v3",
      dataset: "transactions-2026-q1",
      epochs: 50,
    },
  });
  console.log(`Intent submitted: ${intentId}`);

  // Wait for completion - no polling, no task queue, no worker
  const result = await client.waitFor(intentId);
  console.log(`Final status: ${result.status}`);
}

main().catch(console.error);
