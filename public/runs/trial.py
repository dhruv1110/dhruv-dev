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

# Query saved runs
best = run.best(metric="correct", top=1)[0]
print(best.parameters, best.metrics)