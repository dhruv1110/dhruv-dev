from rexf import experiment, run

# Higher scores mean more signs of spam.
spam = [2, 3, 3, 4, 5, 5]
real = [1, 1, 1, 2, 2, 3]

@experiment
def check(level):
    cutoff = 6 - level
    missed = sum(s < cutoff for s in spam)
    hidden = sum(s >= cutoff for s in real)
    return {"correct": 12 - missed - hidden,
            "hidden": hidden,
            "caught": 6 - missed}

run.auto_explore(check, strategy="grid",
    budget=5, parameter_ranges={
        "level": [1, 2, 3, 4, 5]
    })

# Reopen with just the import and this query.
saved = run.find("hidden == 0")
best = max(saved, key=lambda r: r.metrics["caught"])
print(best.parameters, best.metrics)
