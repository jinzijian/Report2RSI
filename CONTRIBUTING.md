# Contribute to Report2RSI

## Claim a task

The [ID mapping](docs/task-ids.md) connects earlier task IDs to `RSI-001` through `RSI-033`. Existing claims stay in the same issues. If the revised scope affects your work, describe what you can reuse and any remaining gaps in that thread.

1. Open the [catalog](https://jinzijian.github.io/Report2RSI/index.html#catalog) and follow the task card’s claim link. The [task-claim label](https://github.com/jinzijian/Report2RSI/issues?q=is%3Aissue+label%3Atask-claim) groups the discussions.
2. Read the thread for existing owners and linked pull requests. Comment with the part you want to own, your target profile, the evidence you can deliver, and any dependencies. For example, “I can check the H100 decode path for RSI-010 against a dense FP32 reference and attach the per-token errors.”
3. A maintainer confirms scope or connects you with someone already working on it. Check that confirmation before duplicating implementation or booking hardware. Multiple contributors can own different parts of one task.
4. Link your patch, test command or resource offer back to the same thread. The maintainer records which checks passed, on what profile, and what still needs work.

| Role | What to contribute |
| --- | --- |
| Task author | Cite the exact report revision and passage. Describe the observed bottleneck and how it survives in the smaller workload. Check existing stable IDs for the same mechanism. |
| Verifier author | Identify the fixed work, independent reference and resource counters. Include a patch that should pass and a plausible error the verifier catches. [Verifier form](https://github.com/jinzijian/Report2RSI/issues/new?template=verifier.yml) |
| Environment contributor | Supply a target profile, base image digest, dependency versions, model revision and offline launch command. Identify the starter or test harness and workload you ran. [Docker form](https://github.com/jinzijian/Report2RSI/issues/new?template=docker.yml) |
| Hardware contributor | Give provider, region, instance type, GPU count and model, time available, and local storage. For RSI-024, describe the dedicated NVMe storage and how to verify physical reads. For RSI-010, describe access to the A100 and H100 and how to verify that both use identical weights. [Hardware form](https://github.com/jinzijian/Report2RSI/issues/new?template=cloud.yml) |
| Maintainer | Confirm claims in the issue, review source evidence, independently replay patches, and publish the versioned catalog and results. |

When sharing measurements, include the task ID and version, profile, command, patch, seed, and run ID if a judge generated one. Identify CPU checks, simulations and GPU measurements explicitly. Share credentials through your organization's private authorization process.

## Design an end-to-end evaluation

Define the input, the subsystem to implement and the final training or inference result a verifier can check. Check correctness and resource limits before measuring full training steps, completed requests or time to recover. Account for data movement, retries and outstanding work at the end of the run.

- **Independent reproduction** (11 tasks). Record the exact reference revision and the component it covers. Test it on the target setup first. Keep the reference code, linked solutions, build history and private tests out of the agent environment. Record any known training exposure separately from network access.
- **Open engineering** (22 tasks). Supply a working starting point and a tuned baseline. Allow changes within the task constraints. Use held-out workloads and report absolute results when a baseline cannot meet a new requirement.

The [public catalog](docs/catalog.json) includes source and reference links for contributors. In the [task browser](https://jinzijian.github.io/Report2RSI/index.html#catalog), **Export prompts** downloads just the filtered IDs, titles, task text, areas and tracks. Use that subset with a clean agent workspace. Keep the full catalog, issue threads and reference code with the evaluator.

Run `python3 scripts/check_catalog.py` from the repository root after editing the catalog. It checks the bilingual data, embedded JavaScript, source index, CPU records and task-to-issue mapping.

## Propose a task

We welcome engineering problems from pretraining, reinforcement learning, model serving, and other areas of frontier-lab work. Cite the report revision and passage, explain which bottleneck a smaller workload should retain, and describe how a verifier could check the result. Search existing tasks for the same mechanism before opening a proposal. [Open a task proposal](https://github.com/jinzijian/Report2RSI/issues/new?template=task-proposal.yml)

A short proposal is enough to begin. Suggest a track and describe one difficult case. Contributors can work out the workload, verifier, Docker image and hardware profile after claiming the task.

For example, [RSI-001](https://jinzijian.github.io/Report2RSI/index.html#case-RSI-001) draws on Qwen3.8-Next §3.1 and “Scaling Muon” in Microsoft’s *Frontier Pre-training at Microsoft AI*. Matrices with identical element counts can take different amounts of time to update. A verifier can check each parameter and momentum update against the full-matrix computation, then compare total training time on identical hardware. [RSI-001 discussion](https://github.com/jinzijian/Report2RSI/issues/30)

## Semiannual release review

Catalog 1.0 is dated **2026-12-06**. The **2026-12-12** revision updates the IDs, tracks and task scope within that snapshot. Reviews take place on June 6 and December 6. The next cutoff is **2027-06-06** and covers reports first made public after 2026-12-06 and through 2027-06-06.

1. Start from the previous release. Search official lab report repositories, project pages and arXiv for documented engineering problems published in the six-month window. For each candidate, record the first public date and its evidence, the revision examined, and the exact page, section or figure. Keep the model launch date and report revision date in separate fields. [Versioned releases](https://github.com/jinzijian/Report2RSI/releases)
2. Compare each observed mechanism with existing task IDs. Keep an ID when a new report supports the same problem. Record the reason for additions, merges and deferred candidates, and state which model, hardware or workload assumptions change in the benchmark.
3. Review task-claim threads and merged pull requests since the previous cutoff. Replay candidate patches against a clean starter, its independent reference and a known error on the declared profile. Record the seed, run ID, fixed work, resource counters and any failed checks. Distinguish CPU, simulated and GPU results. List the hardware profiles still awaiting measurement.
4. Prepare the catalog version, cutoff, source revisions, task changes and verified run evidence. Check public links and starter commands, and link each claim issue to its reviewed contribution. Tag the reviewed commit, publish a GitHub Release with the snapshot and changelog, and update the catalog site. In a cycle with no qualifying new tasks, record the search window and findings in that edition’s release notes.
