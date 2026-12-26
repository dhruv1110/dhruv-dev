"""Build notebooks from the same scripts shipped with the site."""
import json
from pathlib import Path

public = Path(__file__).resolve().parents[1] / 'public'

def notebook(name, help_text, code):
    def cell(kind, body):
        return dict(cell_type=kind, metadata={}, source=body.splitlines(True),
                    **(dict(outputs=[], execution_count=None) if kind == "code" else {}))
    doc = dict(nbformat=4, nbformat_minor=4,
               metadata={"kernelspec": {"name": "python3", "display_name": "Python 3", "language": "python"}},
               cells=[cell("markdown", help_text), *[cell("code", c) for c in code]])
    (public/name).write_text(json.dumps(doc, indent=2) + '\n')

iris = (public/'runs/iris.py').read_text().split('# Run this query')
notebook('runs/iris.ipynb',
         '# Classifier sweep\nUse a fresh RexF addd644 checkout root as your working directory. Install requirements.txt and scikit-learn==1.10.0 in the Python 3.12 kernel. Run the first cell once. It records one intentional failure and five trials. Expect the top score 44 of 45 at k=5.',
         [iris[0], 'from rexf import run\n' + iris[1].split('\n',1)[1]])
notebook('audit/qwen.ipynb',
         '# Compare recorded Qwen predictions\nInstall posttune-audit 5132ed2 and use the extracted folder with compare.py and all four snapshot pairs. The illustrative 2% limit fails for Q4_K_M. This measures drift. Score the actual answers separately.',
         ['from compare import audit, compare\nsuite = audit.load_suite("builtin_fast_v1")\nresults = [compare("llamacpp_fp16", "llamacpp_" + v, suite) for v in ("q8_0", "q5_k_m", "q4_k_m")]',
          'limit = 0.02\nfor row in results:\n    print(row["candidate"], row["flips"], "of", row["positions"], "fail" if row["flipRate"] > limit else "pass")\n    print(row["changedPrompts"])'])
