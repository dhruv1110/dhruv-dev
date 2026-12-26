"""Run from the extracted folder with posttune-audit 5132ed2 installed.
Optional CI gate: python compare.py --max-flip 0.03
"""
from pathlib import Path
from statistics import median
from time import perf_counter
import argparse
import json
import posttune_audit as audit

def leading_token(snapshot, index):
    start, end = snapshot.pos_offsets[index:index + 2]
    rank = snapshot.logprobs[start:end].argmax()
    return int(snapshot.token_ids[start + rank])


def compare(base, candidate, suite):
    a, before = audit.load_snapshot(Path(base))
    b, after = audit.load_snapshot(Path(candidate))
    before.check_comparable(after)
    if before.suite_hash != audit.compute_suite_hash(suite):
        raise ValueError("Expected the built-in test suite")
    samples = []
    for _ in range(6):
        start = perf_counter()
        report = audit.compare_snapshots(a, b)
        samples.append((perf_counter() - start) * 1000)
    changed = report.per_position.top1_flipped
    prompts = {}
    example = {}
    for item, start, end in zip(suite, a.prompt_offsets, a.prompt_offsets[1:]):
        count = int(changed[start:end].sum())
        if item.id == "instruction_009":
            example = {
                "prompt": item.id, "position": 8,
                "fp16": leading_token(a, start + 7),
                "candidate": leading_token(b, start + 7),
            }
        if count:
            prompts[item.id] = count
    return {
        "candidate": candidate, "positions": report.num_positions,
        "flips": int(changed.sum()), "flipRate": report.top1_flip_rate,
        "jsd": [report.jsd_lower_mean, report.jsd_upper_mean],
        "tvd": [report.tvd_lower_mean, report.tvd_upper_mean],
        "diffMs": round(median(samples[1:]), 1),
        "bytes": sum(p.stat().st_size for p in Path('.').glob(candidate + '.*')),
        "changedPrompts": prompts,
        "example": example,
    }

if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--max-flip', type=float, help='Fail if any flip rate exceeds this fraction')
    args = parser.parse_args()
    suite = audit.load_suite('builtin_fast_v1')
    results = [compare("llamacpp_fp16", "llamacpp_" + variant, suite)
               for variant in ("q8_0", "q5_k_m", "q4_k_m")]
    print(json.dumps(results, indent=2))
    if args.max_flip is not None and any(r['flipRate'] > args.max_flip for r in results):
        raise SystemExit(1)
