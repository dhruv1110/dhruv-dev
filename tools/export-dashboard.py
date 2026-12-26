"""Export only the five synthetic runs from a clean RexF addd644 checkout.
Run with the checkout on PYTHONPATH and the fresh trial.py database in cwd.
"""
import json
from pathlib import Path
from rexf.dashboard.app import DashboardHandler
from rexf.backends.intelligent_storage import IntelligentStorage

dest = Path(__file__).resolve().parents[1] / "public/runs"
handler = object.__new__(DashboardHandler)
handler.storage = IntelligentStorage("experiments.db")
data = {}
handler._send_json_response = lambda payload: data.update(payload)
handler._serve_stats_api()
handler._serve_experiments_api({})
handler._serve_chart_data_api({})
runs = data["experiments"]
if len(runs) != 5 or not all(r["experiment_name"] == "check" and
        set(r["parameters"]) == {"level"} and set(r["metrics"]) == {"correct","caught","hidden"}
        for r in runs):
    raise ValueError("Expected only the five spam filter trials")
(dest / "history.json").write_text(json.dumps(runs, indent=2) + "\n")
html = handler._generate_dashboard_html().replace(
    'https://cdn.jsdelivr.net/npm/chart.js@3.9.1/dist/chart.min.js', './chart.min.js')
# Preserve the upstream charts and controls, replacing the server calls with recorded data.
start = html.index('                // Load stats')
end = html.index('                // Populate dropdowns')
payload = json.dumps(data).replace('<', '\\u003c')
html = html[:start] + f"""
                chartData = {payload};
                updateStatsDisplay(chartData.stats);
                updateExperimentsDisplay(chartData.experiments);
""" + html[end:]
html = html.replace('setInterval(loadData, 30000);', '').replace('0.00\';  // Simplified for now', """' + stats.performance.avg_duration.toFixed(6);""")
html = html.replace('RexF Experiment Dashboard</h1>', 'RexF Experiment Dashboard · Recorded runs</h1>')
html = html.replace('</style>', '''
    .charts-section, .stats-grid {grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr))}
    .chart-card, .experiments-section {min-width:0;overflow:auto}
    .chart-header,.chart-controls {flex-wrap:wrap}
    @media(max-width:550px){.container,.chart-card,.experiments-section{padding:12px}}
    </style>''')
html = html.replace('</body>', '<footer style="padding:1rem">Recorded from RexF addd644 · <a href="./licenses.txt">Licenses</a></footer></body>')
(dest / "dashboard.html").write_text('\n'.join(line.rstrip() for line in html.splitlines()) + '\n')
