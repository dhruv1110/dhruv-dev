"""Export the six synthetic experiment records made by public/runs/iris.py."""
import json
from rexf import run

rows = run.failed() + run.best(metric="iris_correct", top=6)
records = [
    dict(id=row.run_id, status=row.status, k=row.parameters["neighbors"],
         correct=row.metrics.get("iris_correct"))
    for row in sorted(rows, key=lambda item: item.parameters["neighbors"])
]
if ([row["k"] for row in records] != [0, 1, 3, 5, 7, 9]
        or records[0]["status"] != "failed"
        or any(row["status"] != "completed" for row in records[1:])):
    raise ValueError("Run iris.py once with an empty database before exporting")
print(json.dumps(records, indent=2))
