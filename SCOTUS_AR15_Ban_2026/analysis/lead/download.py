#!/usr/bin/env python3
"""Download the official inputs for the lead/geographic-violence analysis."""

from __future__ import annotations

import argparse
import hashlib
import json
from datetime import date
from pathlib import Path

import requests


ROOT = Path(__file__).resolve().parents[2]
RAW = ROOT / "research" / "lead"
HEADERS = {"User-Agent": "OriginalPower-lead-correlation/1.0 (research download)"}

FILES = {
    "new_york/child_lead_nta.json": "https://raw.githubusercontent.com/nychealth/EHDP-data/production/indicators/data/2216.json",
    "new_york/time_periods.json": "https://raw.githubusercontent.com/nychealth/EHDP-data/production/indicators/metadata/TimePeriods.json",
    "new_york/nta2010.topo.json": "https://raw.githubusercontent.com/nychealth/EHDP-data/production/geography/NTA2010.topo.json",
    "new_york/shooting_victims_2019_present.csv": "https://data.cityofnewyork.us/resource/833y-fsy8.csv?$where=occur_date>='2019-01-01'&$limit=100000",
    "new_york/nta_population_2010.csv": "https://data.cityofnewyork.us/resource/rnsn-acs2.csv?$limit=500",
    "philadelphia/child_blood_lead_levels_by_ct.geojson": "https://phl.carto.com/api/v2/sql?filename=child_blood_lead_levels_by_ct&format=geojson&q=SELECT+*+FROM+child_blood_lead_levels_by_ct&skipfields=cartodb_id",
    "philadelphia/shooting_victims_2019_present.csv": "https://phl.carto.com/api/v2/sql?format=csv&q=SELECT objectid, date_, fatal, officer_involved, ST_X(the_geom) lon, ST_Y(the_geom) lat FROM shootings WHERE date_>='2019-01-01'",
    "chicago/child_lead_by_community_area.csv": "https://data.cityofchicago.org/resource/v2z5-jyrq.csv?$limit=100000",
    "chicago/shooting_victims_2019_present.csv": "https://data.cityofchicago.org/resource/gumc-mgzr.csv?$select=date,victimization_primary,latitude,longitude,unique_id&$where=gunshot_injury_i='YES' AND date>='2019-01-01'&$limit=100000",
    "chicago/community_areas.geojson": "https://data.cityofchicago.org/resource/igwz-8jzy.geojson?$limit=100",
    "chicago/tl_2020_17_tract.zip": "https://www2.census.gov/geo/tiger/TIGER2020/TRACT/tl_2020_17_tract.zip",
    "baltimore/child_lead_by_csa.geojson": "https://services1.arcgis.com/mVFRs7NF4iFitgbY/arcgis/rest/services/Ebll/FeatureServer/0/query?where=1%3D1&outFields=%2A&outSR=4326&f=geojson",
    "baltimore/tl_2020_24_tract.zip": "https://www2.census.gov/geo/tiger/TIGER2020/TRACT/tl_2020_24_tract.zip",
    "united_states/cdc_firearm_homicide_2020_2024.csv": "https://data.cdc.gov/resource/fpsi-y8tj.csv?$where=intent='FA_Homicide' AND period between '2020' AND '2024'&$limit=10000",
    "united_states/nst_est2024_alldata.csv": "https://www2.census.gov/programs-surveys/popest/datasets/2020-2024/state/totals/NST-EST2024-ALLDATA.csv",
}

CENSUS_REPORTER = {
    "chicago/acs_latest_tract_population.json": "https://api.censusreporter.org/1.0/data/show/latest?table_ids=B01003&geo_ids=140%7C05000US17031",
    "philadelphia/acs_latest_tract_population.json": "https://api.censusreporter.org/1.0/data/show/latest?table_ids=B01003&geo_ids=140%7C05000US42101",
    "baltimore/acs_latest_tract_population.json": "https://api.censusreporter.org/1.0/data/show/latest?table_ids=B01003&geo_ids=140%7C05000US24510",
    "united_states/acs_latest_pre1950_housing_by_state.json": "https://api.censusreporter.org/1.0/data/show/latest?table_ids=B25034&geo_ids=040%7C01000US",
}

BALTIMORE_QUERY = "https://services1.arcgis.com/UWYHeuuJISiGmgXx/ArcGIS/rest/services/Part1_Crime/FeatureServer/0/query"


def get(url: str) -> bytes:
    response = requests.get(url, timeout=180, headers=HEADERS)
    response.raise_for_status()
    if response.content.lstrip().lower().startswith(b"<html"):
        raise ValueError(f"HTML response received for data URL: {url}")
    return response.content


def save(relative: str, url: str, force: bool, manifest: list[dict]) -> None:
    path = RAW / relative
    path.parent.mkdir(parents=True, exist_ok=True)
    if force or not path.exists():
        path.write_bytes(get(url))
    payload = path.read_bytes()
    manifest.append({
        "file": relative,
        "url": url,
        "download_date": date.today().isoformat(),
        "bytes": len(payload),
        "sha256": hashlib.sha256(payload).hexdigest(),
    })


def download_baltimore(force: bool, manifest: list[dict]) -> None:
    relative = "baltimore/nonfatal_shootings_2019_2022.json"
    path = RAW / relative
    if force or not path.exists():
        rows: list[dict] = []
        offset = 0
        while True:
            params = {
                "where": "Description LIKE '%SHOOTING%' AND CrimeDateTime>=timestamp '2019-01-01 00:00:00'",
                "outFields": "*",
                "orderByFields": "RowID",
                "resultOffset": offset,
                "resultRecordCount": 1000,
                "outSR": 4326,
                "f": "json",
            }
            response = requests.get(BALTIMORE_QUERY, params=params, timeout=180, headers=HEADERS)
            response.raise_for_status()
            page = response.json()["features"]
            rows.extend(page)
            offset += len(page)
            if len(page) < 1000:
                break
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(json.dumps(rows))
    payload = path.read_bytes()
    manifest.append({
        "file": relative,
        "url": BALTIMORE_QUERY,
        "download_date": date.today().isoformat(),
        "bytes": len(payload),
        "sha256": hashlib.sha256(payload).hexdigest(),
        "query": "Description LIKE '%SHOOTING%' AND CrimeDateTime >= 2019-01-01",
    })


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--force", action="store_true", help="replace existing downloads")
    args = parser.parse_args()
    manifest: list[dict] = []
    for relative, url in {**FILES, **CENSUS_REPORTER}.items():
        if "gva_incidents_" in relative.lower():
            raise RuntimeError("Synthetic GVA inputs are forbidden")
        save(relative, url, args.force, manifest)
    download_baltimore(args.force, manifest)
    (RAW / "download_manifest.json").write_text(json.dumps(manifest, indent=2) + "\n")
    print(f"Recorded {len(manifest)} official files in {RAW / 'download_manifest.json'}")


if __name__ == "__main__":
    main()
