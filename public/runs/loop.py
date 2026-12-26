import json
from pathlib import Path
from itertools import product

spam = [2, 3, 3, 4, 5, 5]
real = [1, 1, 1, 2, 2, 3]

def check(level):
    cutoff = 6 - level
    caught = sum(s >= cutoff for s in spam)
    hidden = sum(s >= cutoff for s in real)
    return dict(level=level, caught=caught,
                hidden=hidden, correct=6+caught-hidden)

path = Path("spam-results.json")
if not path.exists():
    rows = [check(k) for k, in product(range(1, 6))]
    path.write_text(json.dumps(rows))

saved = json.loads(path.read_text())
eligible = [r for r in saved if r["hidden"] == 0]
print(max(eligible, key=lambda r: r["caught"]))
