# Hatchet Alternative - Durable Execution

AXME is a coordination infrastructure for durable execution of long-running intents across distributed systems.

Hatchet gives you durable task execution with workers and queues. But it stops at machine-to-machine workflows. Need a human to approve a model before deployment? Need to coordinate across multiple agents? Need protocol-level delivery guarantees instead of queue-level retries? Build it yourself. AXME handles human-in-the-loop, multi-agent coordination, and delivery guarantees at the protocol level.

> **Alpha** - Built with [AXME](https://github.com/AxmeAI/axme) (AXP Intent Protocol).
> [cloud.axme.ai](https://cloud.axme.ai) - [hello@axme.ai](mailto:hello@axme.ai)

---

## The Problem

You need durable task execution for long-running pipelines. Your options:

### Hatchet (workers + task queues + workflow engine)

```python
from hatchet_sdk import Hatchet, Context

hatchet = Hatchet()

@hatchet.workflow(on_events=["ml:train"])
class TrainingPipeline:
    @hatchet.step()
    def load_dataset(self, context: Context):
        dataset = context.workflow_input()["dataset"]
        # Load and validate dataset
        return {"rows": 1000000}

    @hatchet.step(parents=["load_dataset"])
    def train_model(self, context: Context):
        model = context.workflow_input()["model"]
        epochs = context.workflow_input()["epochs"]
        # Train the model
        return {"accuracy": 0.9847}

    @hatchet.step(parents=["train_model"])
    def save_artifacts(self, context: Context):
        # Save model artifacts
        return {"url": "s3://models/fraud-detector-v3/latest"}

    # Want human approval before deploy? Not built in.
    # Want to fan out to multiple agents? Build it yourself.
    # Want the receiver to choose delivery mode? Not supported.

worker = hatchet.worker("ml-worker")
worker.register_workflow(TrainingPipeline())
worker.start()
```

**Plus:** Hatchet server (self-hosted or Cloud), worker processes to run and scale, queue configuration, engine operations.

### AXME (4 lines, managed service)

```python
intent_id = client.send_intent({
    "intent_type": "intent.tasks.run.v1",
    "to_agent": "agent://myorg/production/task-runner",
    "payload": {"task_type": "ml_training_pipeline", "model": "fraud-detector-v3"},
})
result = client.wait_for(intent_id)
```

---

## Quick Start

### Python

```bash
pip install axme
export AXME_API_KEY="your-key"   # Get one: axme login
```

```python
from axme import AxmeClient, AxmeClientConfig
import os

client = AxmeClient(AxmeClientConfig(api_key=os.environ["AXME_API_KEY"]))

intent_id = client.send_intent({
    "intent_type": "intent.tasks.run.v1",
    "to_agent": "agent://myorg/production/task-runner",
    "payload": {
        "task_id": "TASK-2026-5567",
        "task_type": "ml_training_pipeline",
        "model": "fraud-detector-v3",
        "dataset": "transactions-2026-q1",
        "epochs": 50,
    },
})

print(f"Submitted: {intent_id}")
result = client.wait_for(intent_id)
print(f"Done: {result['status']}")
```

### TypeScript

```bash
npm install @axme/axme
```

```typescript
import { AxmeClient } from "@axme/axme";

const client = new AxmeClient({ apiKey: process.env.AXME_API_KEY! });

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

console.log(`Submitted: ${intentId}`);
const result = await client.waitFor(intentId);
console.log(`Done: ${result.status}`);
```

---

## More Languages

| Language | Directory | Install |
|----------|-----------|---------|
| [Python](python/) | `python/` | `pip install axme` |
| [TypeScript](typescript/) | `typescript/` | `npm install @axme/axme` |

---

## Hatchet vs AXME

| | Hatchet | AXME |
|---|---|---|
| **Model** | Worker-based task execution | Intent lifecycle with durable delivery |
| **Human-in-the-loop** | Not built in | Built-in (8 task types) |
| **Multi-agent** | Single-service workers | First-class (agents, services, humans) |
| **Delivery** | Queue-level retries | Protocol-level delivery guarantees (5 modes) |
| **Infrastructure** | Hatchet server + workers | AXME Cloud (managed) |
| **Setup time** | Hours (server + workers + queues) | Minutes (SDK + API key) |
| **Approval gates** | Build it yourself | Built-in with reminders and escalation |
| **Observability** | Dashboard | Real-time SSE lifecycle stream |
| **Best for** | Background job processing with DAG steps | Agent-era workflows: services + agents + humans |

Hatchet is good for background task execution with step dependencies. AXME is better when you need human-in-the-loop, multi-agent coordination, or protocol-level delivery guarantees across distributed systems.

---

## How It Works

```
+-----------+  send_intent()   +----------------+   deliver    +-----------+
|           | ---------------> |                | -----------> |           |
|  Client   |                  |   AXME Cloud   |              |   Task    |
|           | <- wait_for() -- |   (platform)   | <- resume()  |  Runner   |
|           |                  |                |  with result |  (agent)  |
+-----------+                  |   retries,     |              |           |
                               |   timeouts,    |              |  trains   |
                               |   delivery     |              |   model   |
                               +----------------+              +-----------+
```

1. Client submits a **task intent** with model and dataset details
2. Platform **delivers** it to the task runner agent
3. Agent **executes** the pipeline (load, init, train, save) and **resumes** with result
4. Client **observes** lifecycle events in real time (SSE stream)
5. Platform handles retries, timeouts, and delivery guarantees

---

## Run the Full Example

### Prerequisites

```bash
# Install CLI (one-time)
curl -fsSL https://raw.githubusercontent.com/AxmeAI/axme-cli/main/install.sh | sh
# Open a new terminal, or run the "source" command shown by the installer

# Log in
axme login

# Install Python SDK
pip install axme
```

### Terminal 1 - submit the scenario

```bash
axme scenarios apply scenario.json
# Note the intent_id in the output
```

### Terminal 2 - start the agent

Get the agent key after scenario apply:

```bash
# macOS
cat ~/Library/Application\ Support/axme/scenario-agents.json | grep -A2 hatchet-alt-runner-demo

# Linux
cat ~/.config/axme/scenario-agents.json | grep -A2 hatchet-alt-runner-demo
```

Run in your language of choice:

```bash
# Python
AXME_API_KEY=<agent-key> python agent.py

# TypeScript (requires Node 20+)
cd typescript && npm install
AXME_API_KEY=<agent-key> npx tsx agent.ts
```

### Verify

```bash
axme intents get <intent_id>
# lifecycle_status: COMPLETED
```

---

## Related

- [AXME](https://github.com/AxmeAI/axme) - project overview
- [AXP Spec](https://github.com/AxmeAI/axp-spec) - open Intent Protocol specification
- [AXME Examples](https://github.com/AxmeAI/axme-examples) - 20+ runnable examples across 5 languages
- [AXME CLI](https://github.com/AxmeAI/axme-cli) - manage intents, agents, scenarios from the terminal

---

Built with [AXME](https://github.com/AxmeAI/axme) (AXP Intent Protocol).
