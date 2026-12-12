# Report2RSI

[Website](https://jinzijian.github.io/Report2RSI/) · [简体中文](README.zh-CN.md) · [Task catalog](https://jinzijian.github.io/Report2RSI/index.html#catalog) · [Contribute](CONTRIBUTING.md)

Can an AI agent build a subsystem that speeds up training or inference while meeting quality and resource limits? Report2RSI tests this engineering capability as one step toward recursive self-improvement (RSI). Each task starts with a problem documented in a frontier lab’s technical report and ends with a working training or inference pipeline.

## Task catalog

The **33 tasks** cover distributed training, reinforcement learning, distillation and training data, long-context inference, and model serving. Each task evaluates correctness before comparing end-to-end performance.

| Track | Tasks | What the agent delivers |
| --- | ---: | --- |
| Independent reproduction | 11 | Rebuild a target subsystem without access to its reference implementation. Compare both versions on the same workload and hardware. |
| Open engineering | 22 | Improve a working system using any approach within the task constraints. Compare against a tuned baseline on held-out workloads. |

- [RSI-001 · Distributed Muon](https://jinzijian.github.io/Report2RSI/index.html#case-RSI-001) asks the agent to reassemble sharded matrices, balance updates across workers and write parameters back. Check weights and momentum after each update and time the entire training run against the method authors’ implementation.
- [RSI-009 · Live policy updates](https://jinzijian.github.io/Report2RSI/index.html#case-RSI-009) asks the agent to keep sampling available when a weight transfer fails midway. Each request must use a consistent model version. Measure how long both replicas take to return their first batches under the new policy.

**Catalog 1.0** was published on December 6, 2026. The December 12 revision assigns IDs `RSI-001` through `RSI-033` independently of track and source. Existing claim issues and starter paths stay in place.

[Public task data](docs/catalog.json) · [ID mapping](docs/task-ids.md) · [Sources and review](https://jinzijian.github.io/Report2RSI/sources.html) · [Releases](https://github.com/jinzijian/Report2RSI/releases)

## Claim a task

Follow the claim link on a task card and read the existing discussion. Comment with the part you want to own, such as refining the workload, writing a verifier, packaging a Docker image, or providing hardware. Include the evidence you can deliver. A maintainer coordinates scope in the same thread. If you already claimed a task, keep using that issue.

[Task claims](https://github.com/jinzijian/Report2RSI/issues?q=is%3Aissue+label%3Atask-claim) · [Contribution guide](CONTRIBUTING.md)

## Run a CPU starter

Both starters run offline with Python 3.9 or later and the standard library. They exercise individual behaviors on CPU. Hardware calibration and end-to-end performance measurements are pending.

| Task | Local check | Full engineering goal |
| --- | --- | --- |
| [RSI-010 · Policy probabilities](starters/M3) | Score fixed target tokens using causal training and incremental decoding in a small numerical model. | Align probabilities across A100 and H100, verify a policy update, and measure throughput. |
| [RSI-024 · SSD-backed KV cache](starters/X2) | Replay page requests and inspect the cache planner’s transfer commands. | Implement GPU-initiated NVMe I/O in a shared decoder, verify the outputs, and time generation with cold and warm caches. |

Run each example from the repository root.

```sh
(cd starters/M3 && python3 worker.py < example.json)
(cd starters/X2 && python3 dev.py)
```

## Catalog updates

[Propose a task](CONTRIBUTING.md#propose-a-task) with a report passage, a workload that preserves the bottleneck, and a way to verify the result. Maintainers review new reports, implementations and measurements on June 6 and December 6. The [next review](CONTRIBUTING.md#semiannual-release-review) is **June 6, 2027**.

## Preview the website locally

Run this command from the repository root and open [the local preview](http://localhost:8000).

```sh
python3 -m http.server --bind 127.0.0.1 --directory docs 8000
```

GitHub Pages serves the `/docs` folder on `main`.
