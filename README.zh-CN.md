# Report2RSI

[官网](https://jinzijian.github.io/Report2RSI/index.zh.html) · [English](README.md) · [浏览题库](https://jinzijian.github.io/Report2RSI/index.zh.html#catalog) · [参与贡献](CONTRIBUTING.md)

智能体能否独立开发一个子系统，在保证结果正确的前提下，加快模型训练或推理？这是实现递归自我改进（RSI）所需要的工程能力。Report2RSI 从前沿实验室的技术报告中提炼问题，要求智能体把实现接入真实的训练或推理流程，跑完端到端任务。

## 题库

**33 道题**覆盖分布式训练、强化学习、蒸馏与训练数据、长上下文推理和推理服务。先检查正确性、质量和资源限制，再比较端到端性能。

| 评测方式 | 题数 | 交付与评测 |
| --- | ---: | --- |
| 独立复现 | 11 | 隐藏参考实现，由智能体独立完成目标子系统。在相同硬件和负载下比较两套实现的效率。 |
| 开放研发 | 22 | 允许智能体在任务约束内自主改造现有系统。用未公开的负载与调优过的基线比较。 |

- [RSI-001 · 实现分布式 Muon 优化器](https://jinzijian.github.io/Report2RSI/index.zh.html#case-RSI-001) 要求智能体重组分片矩阵，在多个进程间均衡分配更新工作并回写参数。逐步核对权重和动量，与方法作者的实现比较完整训练耗时。
- [RSI-009 · 让采样服务在策略更新期间保持可用](https://jinzijian.github.io/Report2RSI/index.zh.html#case-RSI-009) 要求权重传输中断后仍能继续采样。确保每条请求使用同一版本的权重，再比较两个副本交齐新版首批样本所需的时间。

**题库 1.0** 于 2026 年 12 月 6 日发布，12 月 12 日修订。新题号从 `RSI-001` 到 `RSI-033`，与题源和评测方式分别维护。认领讨论和起始项目路径保持不变。

[公开题卡数据](docs/catalog.zh.json) · [新旧编号对照](docs/task-ids.md) · [题源与审核](https://jinzijian.github.io/Report2RSI/sources.zh.html) · [历史版本](https://github.com/jinzijian/Report2RSI/releases)

## 认领任务

打开题卡中的认领链接，先查看已有分工，再留言说明准备负责的部分和能提交的验证材料。可以参与细化负载、编写判题器、构建 Docker 环境或提供硬件。维护者会在同一讨论串协调分工。已经认领的题目继续使用原来的 issue，无需重新认领。

[认领讨论列表](https://github.com/jinzijian/Report2RSI/issues?q=is%3Aissue+label%3Atask-claim) · [贡献指南](CONTRIBUTING.md)

## 运行 CPU 起始项目

两个示例只需 Python 3.9 或更高版本及其标准库，即可离线检查部分行为。正式硬件校准和端到端性能测量仍待完成。

| 题目 | 本地检查 | 完整工程目标 |
| --- | --- | --- |
| [RSI-010 · 修复训练与推理之间的策略概率偏差](starters/M3) | 用小型数值模型分别在训练前向和增量解码中对固定的目标词元打分。 | 在 A100 和 H100 上对齐动作概率，验证策略更新并比较吞吐。 |
| [RSI-024 · 用 SSD 扩展长上下文推理的 KV 缓存](starters/X2) | 回放页请求，检查缓存调度器发出的传输命令。 | 在统一解码器中实现 GPU 发起的 NVMe 读写，校验输出并比较冷、热缓存下的完整生成耗时。 |

从仓库根目录分别运行两个示例。

```sh
(cd starters/M3 && python3 worker.py < example.json)
(cd starters/X2 && python3 dev.py)
```

## 题库更新

欢迎[提议新题](CONTRIBUTING.md#propose-a-task)。请附上报告原文位置、能复现瓶颈的负载和验证方法。维护者于每年 6 月 6 日和 12 月 6 日审核新报告、实现和测量结果。[下次审核](CONTRIBUTING.md#semiannual-release-review)在 **2027 年 6 月 6 日**。

## 在本地预览网站

从仓库根目录运行以下命令，再打开[本地预览](http://localhost:8000)。

```sh
python3 -m http.server --bind 127.0.0.1 --directory docs 8000
```

网站通过 GitHub Pages 发布，内容来自 `main` 分支的 `/docs` 目录。
