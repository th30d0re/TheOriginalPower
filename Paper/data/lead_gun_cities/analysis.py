#!/usr/bin/env python3
"""Correlations of childhood blood lead and poverty with gun violence.

Reads units.csv from build_dataset.py. Uses pandas and numpy only.
Writes analysis_output.txt and RESULTS.md.
"""

from __future__ import annotations

import json
from pathlib import Path

import numpy as np
import pandas as pd

HERE = Path(__file__).resolve().parent


def pearson(x, y) -> float:
    x = np.asarray(x, dtype=float)
    y = np.asarray(y, dtype=float)
    x = x - x.mean()
    y = y - y.mean()
    denom = np.sqrt((x * x).sum() * (y * y).sum())
    if denom == 0:
        return float("nan")
    return float((x * y).sum() / denom)


def spearman(x, y) -> float:
    rx = pd.Series(x).rank(method="average").to_numpy()
    ry = pd.Series(y).rank(method="average").to_numpy()
    return pearson(rx, ry)


def partial(x, y, z):
    """Pearson correlation of x and y after linear adjustment for z."""
    x = np.asarray(x, dtype=float)
    y = np.asarray(y, dtype=float)
    z = np.asarray(z, dtype=float)
    if np.nanstd(x) == 0 or np.nanstd(y) == 0 or np.nanstd(z) == 0:
        return float("nan")

    def resid(a, b):
        design = np.column_stack([np.ones(len(b)), b])
        coef, *_ = np.linalg.lstsq(design, a, rcond=None)
        return a - design @ coef

    return pearson(resid(x, z), resid(y, z))


def fmt(value) -> str:
    if value is None or (isinstance(value, float) and not np.isfinite(value)):
        return "—"
    return f"{value:+.2f}"


def correlate(frame: pd.DataFrame) -> dict | None:
    use = frame.replace([np.inf, -np.inf], np.nan).dropna(subset=["lead", "poverty", "violence_rate"])
    if len(use) < 5:
        use_lead = frame.replace([np.inf, -np.inf], np.nan).dropna(subset=["lead", "violence_rate"])
        if len(use_lead) < 5:
            return None
        return {
            "n": len(use_lead),
            "n_poverty": 0,
            "pearson_lead": pearson(use_lead["lead"], use_lead["violence_rate"]),
            "spearman_lead": spearman(use_lead["lead"], use_lead["violence_rate"]),
            "pearson_poverty": float("nan"),
            "spearman_poverty": float("nan"),
            "partial_lead": float("nan"),
            "years": use_lead["years"].iloc[0],
            "unit": use_lead["unit"].iloc[0],
            "lead_measure": use_lead["lead_measure"].iloc[0],
            "violence_measure": use_lead["violence_measure"].iloc[0],
            "source_lead": use_lead["source_lead"].iloc[0],
            "source_violence": use_lead["source_violence"].iloc[0],
        }
    return {
        "n": len(use),
        "n_poverty": len(use),
        "pearson_lead": pearson(use["lead"], use["violence_rate"]),
        "spearman_lead": spearman(use["lead"], use["violence_rate"]),
        "pearson_poverty": pearson(use["poverty"], use["violence_rate"]),
        "spearman_poverty": spearman(use["poverty"], use["violence_rate"]),
        "partial_lead": partial(use["lead"], use["violence_rate"], use["poverty"]),
        "years": use["years"].iloc[0],
        "unit": use["unit"].iloc[0],
        "lead_measure": use["lead_measure"].iloc[0],
        "violence_measure": use["violence_measure"].iloc[0],
        "source_lead": use["source_lead"].iloc[0],
        "source_violence": use["source_violence"].iloc[0],
    }


def main() -> None:
    frame = pd.read_csv(HERE / "units.csv")
    skips = json.loads((HERE / "skips.json").read_text()) if (HERE / "skips.json").exists() else []
    lines = ["Lead, poverty, and gun violence", ""]
    results = []
    for place, group in frame.groupby("place", sort=False):
        stats = correlate(group)
        if stats is None:
            lines.append(f"{place}: fewer than 5 complete rows")
            continue
        stats["place"] = place
        results.append(stats)
        lines.append(place)
        lines.append(f"  unit: {stats['unit']}")
        lines.append(f"  years: {stats['years']}")
        lines.append(f"  n = {stats['n']}")
        lines.append(f"  lead measure: {stats['lead_measure']}")
        lines.append(f"  violence measure: {stats['violence_measure']}")
        lines.append(
            f"  lead     Pearson r = {stats['pearson_lead']:+.3f}   "
            f"Spearman rho = {stats['spearman_lead']:+.3f}"
        )
        lines.append(
            f"  poverty  Pearson r = {stats['pearson_poverty']:+.3f}   "
            f"Spearman rho = {stats['spearman_poverty']:+.3f}"
        )
        lines.append(f"  partial r, lead controlling for poverty = {stats['partial_lead']:+.3f}")
        lines.append(f"  sources: {stats['source_lead']} | {stats['source_violence']}")
        lines.append("")
    if any(item["place"] == "Chicago" for item in results):
        chi = next(item for item in results if item["place"] == "Chicago")
        lines.append(
            f"Chicago sanity check: Pearson r(lead, shootings) = {chi['pearson_lead']:.3f} "
            f"(published figure 0.88). Pearson r(poverty, shootings) = {chi['pearson_poverty']:.3f} "
            f"(published figure 0.79)."
        )
        lines.append("")
    lines.append("Not computed")
    for skip in skips:
        lines.append(f"- {skip['place']}: {skip['reason']}")
    text = "\n".join(lines) + "\n"
    (HERE / "analysis_output.txt").write_text(text)
    print(text)

    header = (
        "| Place | Unit | n | Years | r lead (Pearson) | r lead (Spearman) | "
        "r poverty (Pearson) | r poverty (Spearman) | partial r, lead given poverty | Sources |"
    )
    sep = "|" + "---|" * 10
    body = []
    for item in results:
        sources = f"[lead]({item['source_lead']}) [violence]({item['source_violence']})"
        body.append(
            f"| {item['place']} | {item['unit']} | {item['n']} | {item['years']} | "
            f"{fmt(item['pearson_lead'])} | {fmt(item['spearman_lead'])} | "
            f"{fmt(item['pearson_poverty'])} | {fmt(item['spearman_poverty'])} | "
            f"{fmt(item['partial_lead'])} | {sources} |"
        )
    skipped = "\n".join(f"- **{skip['place']}.** {skip['reason']}" for skip in skips)
    caveats = "\n".join([
        "The lead number is the share of children who were tested and had a high result, not the share of all children. Clinics test higher-risk children more often, so the share moves with who gets a test.",
        "Some of these comparisons use a few dozen neighborhoods, and a handful of places with very high values can pull a Pearson correlation.",
        "A correlation is not a cause. Lead, poverty, and gun violence sit in the same neighborhoods for many reasons at once.",
        "The blood tests and the shootings are usually not from the same years. In Chicago the tests are from 1999–2003 and the shootings are from 2021–2025.",
        "CDC says these surveillance percentages should not be ranked across states, because states do not test children under the same rules. County lead files hide counts below 6, and the homicide file hides counties with fewer than 10 deaths, so small places fall out.",
    ])
    results_md = f"""# RESULTS — childhood lead and gun violence

Each violence rate for a city is incidents or victims per 10,000 residents per year.
The state rate is CDC firearm homicides per 100,000 per year. Lead is the share of
tested children above the threshold named in the years column. Partial r is the
Pearson correlation of lead and the violence rate after a linear adjustment for
the poverty rate. Full file hashes are in `DATA_LOG.md`. The run log is
`analysis_output.txt`.

{header}
{sep}
{chr(10).join(body)}

## Not included

{skipped}

## Caveats

{caveats}
"""
    (HERE / "RESULTS.md").write_text(results_md)
    print("wrote RESULTS.md")


if __name__ == "__main__":
    main()
