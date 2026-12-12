# RSI-024 · Extend the KV cache to SSD for long-context inference

This CPU starter demonstrates the page interface, correctness checks and cache limits. The independent reproduction task goes further. Build a GPU-initiated storage backend for a shared decoder and measure complete generation with real NVMe transfers. The directory keeps its original name so existing scripts continue to work.

Implement a cache planner for a decoder with limited GPU and host memory. Layer computation gives the planner time to transfer pages whose IDs have already been revealed. The judge controls the selector, page contents, and consumption events.

## Run the public example

From the repository root, run the following commands with Python 3.9 or later. The public replay uses the standard library.

```sh
cd starters/X2
python3 dev.py
python3 -m cProfile -s cumulative dev.py
```

The example prints the planner's commands for a sequence of reveal and consume events. Each event identifies a session, token, layer, and list of page IDs.

## Modify the CPU starter

Edit `Planner` in `solution.py`. Return a JSON array of commands for each event. The judge executes them in order. The tiers are `hbm` and `dram`, and one slot holds one entire page.

| Command | Effect |
| --- | --- |
| `["read", tier, page]` | Reserve a destination slot and start reading a revealed page from the file. |
| `["copy", src, dst, page]` | Reserve a destination slot and make a copy while retaining the source. |
| `["drop", tier, page]` | Wait for outstanding operations on the slot and release it. |
| `["zero", tier, page]` | Fill a slot with zeros. The judge checks the resulting bytes at consumption. |

At each consume event, every requested page must be present in HBM when the commands finish. The judge checks slot capacity, page identity and content, and attention output. Timing continues through the final outstanding transfer.

The CPU example uses logical pools and reads that can hit the operating system cache. For GPU measurements, hold the selector, cache policy and attention backend fixed. Use dedicated disposable NVMe storage on a compatible CUDA host. Measure actual storage traffic, peak memory and both cold and warm runs through the last transfer. Never run raw write tests on a drive containing data you need.

After editing, run this command from `starters/X2`.

```sh
git diff --relative HEAD -- solution.py > ../../RSI-024.patch
```

[Task card and report source](https://jinzijian.github.io/Report2RSI/#case-RSI-024) · [Contribution guide](../../CONTRIBUTING.md)
