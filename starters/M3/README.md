# RSI-010 · Correct policy probability drift between training and inference

This CPU starter checks how a fixed target is scored before selection. The full open engineering task also tests policy gradients and an optimizer update across training and inference backends. The directory keeps its original name so existing scripts continue to work.

Measure the log probability of each fixed target action on a causal training path and an incremental decoding path. Both paths should see the same prefix and use the same weights. Score over the full vocabulary at temperature 1, then append the target token to the decode history.

## Run the public example

From the repository root, run the following commands with Python 3.9 or later. The CPU starter uses only the standard library and the bundled BF16 weights.

```sh
cd starters/M3
python3 worker.py < example.json
python3 -m cProfile -s cumulative worker.py < example.json
```

The worker returns rows of `[request ID, step, target token ID, log probability]`. The example requests the decode path. To exercise the training path on the same requests, run the following command from the same directory.

```sh
python3 -c 'import json; job=json.load(open("example.json")); job["path"]="train"; print(json.dumps(job))' | python3 worker.py
```

## Modify the CPU starter

Edit `solution.py`. The CPU model uses single-head causal attention. Training scores each target with a causal mask, and decoding updates a KV cache one token at a time. CPU lanes A and B exercise two accumulation orders. Compare each action's absolute error and the probability ratio obtained from the difference between the two log probabilities.

For the CUDA profile, `cuda_options()` controls training attention (`sdpa` or `eager`), training microbatch size (1 through 8), and eager versus graph execution for decoding. The proposed calibration uses the same BF16 Qwen2.5-0.5B checkpoint in verl and vLLM, with one A100 and one H100 visible to the runner. It measures each engine on each card, both cross-card directions, throughput, memory, and agreement with an independent dense reference.

After editing, run this command from `starters/M3`.

```sh
git diff --relative HEAD -- solution.py > ../../RSI-010.patch
```

[Task card and report sources](https://jinzijian.github.io/Report2RSI/#case-RSI-010) · [Contribution guide](../../CONTRIBUTING.md)
