"""Run in a fresh RexF addd644 checkout with scikit-learn==1.10.0."""
from sklearn.datasets import load_iris
from sklearn.model_selection import train_test_split
from sklearn.neighbors import KNeighborsClassifier
from rexf import experiment, run

X, y = load_iris(return_X_y=True)
train, valid, labels, expected = train_test_split(
    X, y, test_size=0.3, random_state=42, stratify=y
)

@experiment
def classify(neighbors):
    if neighbors < 1:
        raise ValueError("Choose at least one neighbor")
    model = KNeighborsClassifier(n_neighbors=neighbors)
    model.fit(train, labels)
    return {"iris_correct": int((model.predict(valid) == expected).sum())}

# Record a deliberate failure, inspect it, then try valid inputs.
failed_id = run.single(classify, neighbors=0)
failed = next(r for r in run.failed() if r.run_id == failed_id)
print(failed.status, failed.parameters)
for k in [1, 3, 5, 7, 9]:
    run.single(classify, neighbors=k)

# Run this query again in the same folder without repeating training.
for result in run.best(metric="iris_correct", top=5):
    print(result.parameters["neighbors"], result.metrics["iris_correct"], "of", len(valid))
