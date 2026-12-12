"""Check the bilingual GitHub Pages catalog with Python's standard library."""
import json
from pathlib import Path
from collections import Counter

DOCS = Path(__file__).resolve().parents[1] / "docs"


def read(name):
    return (DOCS / name).read_text(encoding="utf-8")


def check_language(suffix):
    catalog = json.loads(read(f"catalog{suffix}.json"))
    payload = read(f"catalog-data{suffix}.js").strip()
    assert payload.startswith("window.FLB_CATALOG = ")
    assert catalog == json.loads(payload.split(" = ", 1)[1].rstrip(";"))
    tasks = catalog["tasks"]
    for key in ("id", "legacy_id", "claim_issue_url"):
        assert len({t[key] for t in tasks}) == len(tasks), key

    by_id = {t["id"]: t for t in tasks}
    sources = json.loads(read(f"sources{suffix}.json"))
    page = read(f"sources{suffix}.html")
    mapping = read("task-ids.md").splitlines()
    linked = set()
    for source in sources["primary"] + sources["supporting"]:
        assert source["task_ids"] == [e["task"] for e in source["evidence"]]
        for entry in source["evidence"]:
            key = entry["task"]
            assert by_id[key]["title"] == entry["title"], key
            assert f'index{suffix}.html#case-{key}"' in page, key
            linked.add(key)
    assert linked == set(by_id)
    for task in tasks:
        key = task["id"]
        assert task["track"] in ("reproduction", "open")
        assert (task["track"] == "open") == (task["reference_type"] == "baseline")
        assert task["reference_url"].startswith("https://")
        assert task["reference"] and task["reference_note"]
        assert task["prompt"] and task["oracle"] and task["metrics"]
        assert task["sources"] and task["cloud"]
        prefix = f'| {key} | {task["legacy_id"]} |'
        row, = (line for line in mapping if line.startswith(prefix))
        assert task["title"] in row and task["claim_issue_url"] in row
        if task["maturity"] == "executable":
            record = json.loads(read(f"evidence/{key}.json"))
            assert record["task"] == key and record["legacy_id"] == task["legacy_id"]
            assert (DOCS.parent / "starters" / task["legacy_id"] / "solution.py").is_file()
    return tasks


if __name__ == "__main__":
    en, zh = check_language(""), check_language(".zh")
    assert len(en) == len(zh)
    for task, translated in zip(en, zh):
        for field in ("id", "legacy_id", "area", "track", "first_batch", "claim_issue_url",
                      "reference_type", "reference_url", "maturity", "hardware"):
            assert task[field] == translated[field], (task["id"], field)
        assert [s["url"] for s in task["sources"]] == [s["url"] for s in translated["sources"]]
    print(f"Verified {len(en)} bilingual tasks", dict(Counter(t["track"] for t in en)))
