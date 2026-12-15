#!/usr/bin/env python3
"""Compute spatial childhood-lead and firearm-violence correlations."""

from __future__ import annotations

import json
from pathlib import Path

import geopandas as gpd
import numpy as np
import pandas as pd
from scipy.stats import pearsonr, spearmanr


ROOT = Path(__file__).resolve().parents[2]
RAW = ROOT / "research" / "lead"
OUT = ROOT / "analysis"


def census_reporter_population(path: Path) -> pd.DataFrame:
    payload = json.loads(path.read_text())
    rows = [
        (geoid.split("US")[1], values["B01003"]["estimate"]["B01003001"])
        for geoid, values in payload["data"].items()
    ]
    return pd.DataFrame(rows, columns=["GEOID", "population"])


def statistics(frame: pd.DataFrame, lead: str, outcome: str) -> tuple[int, float, float]:
    complete = frame[[lead, outcome]].replace([np.inf, -np.inf], np.nan).dropna()
    return (
        len(complete),
        float(pearsonr(complete[lead], complete[outcome]).statistic),
        float(spearmanr(complete[lead], complete[outcome]).statistic),
    )


def result(place: str, level: str, years: str, frame: pd.DataFrame,
           lead: str, outcome: str, lead_measure: str, outcome_measure: str,
           sources: list[str]) -> dict:
    n, pearson_r, spearman_rho = statistics(frame, lead, outcome)
    return {
        "place": place,
        "level": level,
        "n": n,
        "years": years,
        "pearson_r": round(pearson_r, 6),
        "spearman_rho": round(spearman_rho, 6),
        "lead_measure": lead_measure,
        "outcome_measure": outcome_measure,
        "sources": sources,
    }


def chicago() -> tuple[dict, pd.DataFrame]:
    folder = RAW / "chicago"
    areas = gpd.read_file(folder / "community_areas.geojson").to_crs(26916)
    areas["geo_id"] = areas["area_numbe"].astype(int)
    lead = pd.read_csv(folder / "child_lead_by_community_area.csv").set_index("community_area_number")
    lead_years = range(1999, 2004)
    elevated = sum(lead[f"elevated_blood_lead_level_in_{year}"] for year in lead_years)
    screened = sum(lead[f"screened_for_lead_in_{year}"] for year in lead_years)
    areas["lead"] = areas["geo_id"].map(elevated / screened)

    tracts = gpd.read_file(folder / "tl_2020_17_tract.zip")
    tracts = tracts.merge(census_reporter_population(folder / "acs_latest_tract_population.json"), on="GEOID")
    tracts = tracts.to_crs(26916).assign(geometry=lambda x: x.geometry.representative_point())
    population_join = gpd.sjoin(tracts[["population", "geometry"]], areas[["geo_id", "geometry"]], predicate="within")
    areas["population"] = areas["geo_id"].map(population_join.groupby("geo_id")["population"].sum())

    shootings = pd.read_csv(folder / "shooting_victims_2019_present.csv")
    shootings["year"] = pd.to_datetime(shootings["date"]).dt.year
    shootings = shootings[shootings["year"].between(2021, 2025)].dropna(subset=["latitude", "longitude"])
    points = gpd.GeoDataFrame(
        shootings,
        geometry=gpd.points_from_xy(shootings["longitude"], shootings["latitude"]),
        crs=4326,
    ).to_crs(26916)
    assigned = gpd.sjoin(points, areas[["geo_id", "geometry"]], predicate="within")
    areas["shootings"] = areas["geo_id"].map(assigned.groupby("geo_id").size()).fillna(0)
    areas["outcome_rate"] = areas["shootings"] / areas["population"] / 5 * 10_000
    areas["geography"] = areas["community"].str.title()
    record = result(
        "Chicago", "community area", "lead 1999-2003; shootings 2021-2025",
        areas, "lead", "outcome_rate",
        "Share of screened children with an elevated blood-lead level; five-year pooled counts",
        "Police-recorded gunshot-injury victims per 10,000 residents per year",
        [
            "https://data.cityofchicago.org/d/v2z5-jyrq",
            "https://data.cityofchicago.org/d/gumc-mgzr",
            "https://data.cityofchicago.org/d/igwz-8jzy",
            "https://api.censusreporter.org/1.0/data/show/latest?table_ids=B01003&geo_ids=140%7C05000US17031",
            "https://www2.census.gov/geo/tiger/TIGER2020/TRACT/tl_2020_17_tract.zip",
        ],
    )
    return record, areas


def new_york() -> tuple[dict, pd.DataFrame]:
    folder = RAW / "new_york"
    areas = gpd.read_file(folder / "nta2010.topo.json").set_crs(4326)
    lead = pd.DataFrame(json.loads((folder / "child_lead_nta.json").read_text()))
    lead = lead[(lead["MeasureID"] == 888) & (lead["TimePeriodID"] == 236) & (lead["GeoType"] == "NTA2010")]
    lead = lead[["GeoID", "Value"]].rename(columns={"Value": "lead"})
    lead["GeoID"] = lead["GeoID"].astype(int)
    population = pd.read_csv(folder / "nta_population_2010.csv")[[
        "geographic_area_neighborhood_tabulation_area_nta_code", "total_population_2010_number"
    ]].rename(columns={
        "geographic_area_neighborhood_tabulation_area_nta_code": "NTACode",
        "total_population_2010_number": "population",
    })
    areas["GeoID"] = areas["GEOCODE"].astype(int)
    areas = areas.merge(lead, on="GeoID").merge(population, on="NTACode")

    shootings = pd.read_csv(folder / "shooting_victims_2019_present.csv", low_memory=False)
    shootings["year"] = pd.to_datetime(shootings["occur_date"]).dt.year
    shootings = shootings[shootings["year"].between(2019, 2025)].dropna(subset=["latitude", "longitude"])
    points = gpd.GeoDataFrame(
        shootings,
        geometry=gpd.points_from_xy(shootings["longitude"], shootings["latitude"]),
        crs=4326,
    )
    assigned = gpd.sjoin(points, areas[["NTACode", "geometry"]], predicate="within")
    areas["shootings"] = areas["NTACode"].map(assigned.groupby("NTACode").size()).fillna(0)
    areas["outcome_rate"] = areas["shootings"] / areas["population"] / 7 * 10_000
    areas["geo_id"] = areas["NTACode"]
    areas["geography"] = areas["GEONAME"]
    record = result(
        "New York City", "2010 neighborhood tabulation area", "lead 2011-2015; shootings 2019-2025",
        areas, "lead", "outcome_rate",
        "Children under 6 with blood lead at least 5 mcg/dL per 1,000 tested; 2011-2015 combined",
        "NYPD shooting victims per 10,000 2010 residents per year",
        [
            "https://raw.githubusercontent.com/nychealth/EHDP-data/production/indicators/data/2216.json",
            "https://raw.githubusercontent.com/nychealth/EHDP-data/production/geography/NTA2010.topo.json",
            "https://data.cityofnewyork.us/d/833y-fsy8",
            "https://data.cityofnewyork.us/d/rnsn-acs2",
        ],
    )
    return record, areas


def philadelphia() -> tuple[dict, pd.DataFrame]:
    folder = RAW / "philadelphia"
    areas = gpd.read_file(folder / "child_blood_lead_levels_by_ct.geojson").to_crs(4326)
    areas["GEOID"] = areas["census_tract"].astype(str)
    areas = areas.merge(census_reporter_population(folder / "acs_latest_tract_population.json"), on="GEOID")
    areas["lead"] = areas["perc_5plus"]

    shootings = pd.read_csv(folder / "shooting_victims_2019_present.csv")
    shootings["year"] = pd.to_datetime(shootings["date_"]).dt.year
    shootings = shootings[
        shootings["year"].between(2019, 2025) & shootings["officer_involved"].ne("Y")
    ].dropna(subset=["lat", "lon"])
    points = gpd.GeoDataFrame(
        shootings,
        geometry=gpd.points_from_xy(shootings["lon"], shootings["lat"]),
        crs=4326,
    )
    assigned = gpd.sjoin(points, areas[["GEOID", "geometry"]], predicate="within")
    areas["shootings"] = areas["GEOID"].map(assigned.groupby("GEOID").size()).fillna(0)
    areas["outcome_rate"] = areas["shootings"] / areas["population"] / 7 * 10_000
    areas["geo_id"] = areas["GEOID"]
    areas["geography"] = areas["GEOID"]
    record = result(
        "Philadelphia", "2010 census tract", "lead 2013-2015; shootings 2019-2025",
        areas, "lead", "outcome_rate",
        "Percent of screened children with blood lead at least 5 mcg/dL; 2013-2015 combined; suppressed cells excluded",
        "Police shooting victims per 10,000 residents per year; officer-involved records excluded",
        [
            "https://opendataphilly.org/datasets/philadelphia-child-blood-lead-levels/",
            "https://phl.carto.com/api/v2/sql?filename=child_blood_lead_levels_by_ct&format=geojson&q=SELECT%20*%20FROM%20child_blood_lead_levels_by_ct&skipfields=cartodb_id",
            "https://opendataphilly.org/datasets/shooting-victims/",
            "https://api.censusreporter.org/1.0/data/show/latest?table_ids=B01003&geo_ids=140%7C05000US42101",
        ],
    )
    return record, areas


def united_states() -> tuple[dict, pd.DataFrame]:
    folder = RAW / "united_states"
    housing = json.loads((folder / "acs_latest_pre1950_housing_by_state.json").read_text())
    rows = []
    for geoid, values in housing["data"].items():
        estimate = values["B25034"]["estimate"]
        rows.append({
            "geo_id": int(geoid[-2:]),
            "geography": housing["geography"][geoid]["name"],
            "lead": 100 * (estimate["B25034010"] + estimate["B25034011"]) / estimate["B25034001"],
        })
    states = pd.DataFrame(rows)
    homicide = pd.read_csv(folder / "cdc_firearm_homicide_2020_2024.csv")
    homicide = homicide[homicide["intent"].eq("FA_Homicide") & homicide["period"].between(2020, 2024)]
    homicide["rate"] = pd.to_numeric(homicide["rate"], errors="coerce")
    homicide["geoid"] = homicide["geoid"].astype(int)
    homicide = homicide.groupby("geoid", as_index=False)["rate"].mean().rename(columns={"rate": "outcome_rate"})
    states = states.merge(homicide, left_on="geo_id", right_on="geoid").query("geo_id != 72")
    record = result(
        "United States", "state and District of Columbia", "housing proxy 2024; firearm homicide 2020-2024",
        states, "lead", "outcome_rate",
        "ACS share of housing units built before 1950; proxy for legacy lead-paint risk, not measured childhood blood lead",
        "Mean of annual CDC crude firearm-homicide rates per 100,000; suicides excluded",
        [
            "https://api.censusreporter.org/1.0/data/show/latest?table_ids=B25034&geo_ids=040%7C01000US",
            "https://data.cdc.gov/resource/fpsi-y8tj",
        ],
    )
    return record, states


def baltimore_diagnostic() -> None:
    folder = RAW / "baltimore"
    areas = gpd.read_file(folder / "child_lead_by_csa.geojson")
    columns = [f"ebll{year}" for year in range(10, 20)]
    areas["nonzero_years"] = areas[columns].gt(0).sum(axis=1)
    areas["mean_reported_lead"] = areas[columns].replace(0, np.nan).mean(axis=1)
    areas[["CSA2010", "nonzero_years", "mean_reported_lead", *columns]].to_csv(
        OUT / "lead" / "baltimore_lead_diagnostic.csv", index=False
    )


def main() -> None:
    (OUT / "lead").mkdir(parents=True, exist_ok=True)
    outputs = [chicago(), new_york(), philadelphia(), united_states()]
    records = [record for record, _ in outputs]
    joined = []
    for record, frame in outputs:
        values = frame[["geo_id", "geography", "lead", "outcome_rate"]].copy()
        values.insert(0, "place", record["place"])
        joined.append(values)
    pd.concat(joined, ignore_index=True).to_csv(OUT / "lead" / "joined_values.csv", index=False)
    baltimore_diagnostic()
    (OUT / "lead_r_by_city.json").write_text(json.dumps(records, indent=2) + "\n")
    for record in records:
        print(record)


if __name__ == "__main__":
    main()
