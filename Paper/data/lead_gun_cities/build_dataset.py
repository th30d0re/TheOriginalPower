#!/usr/bin/env python3
"""Build place-level tables of childhood blood lead, poverty, and gun violence.

Official files are saved under sources/. Chicago's lead, boundaries, population,
and shooting extract are copied from the book repo's earlier portal download so
the published community-area correlation can be reproduced. Every other table
is downloaded here. analysis.py reads units.csv and does not do spatial joins.

Run:  python3 build_dataset.py
Needs: pandas, geopandas, requests, openpyxl, numpy.
"""

from __future__ import annotations

import hashlib
import json
import shutil
import sys
from datetime import date
from pathlib import Path

import geopandas as gpd
import numpy as np
import pandas as pd
import requests

HERE = Path(__file__).resolve().parent
SRC = HERE / "sources"
RESEARCH = Path(
    "/Users/emmanuel/Documents/Theory/TheOriginalPower/SCOTUS_AR15_Ban_2026/research/lead"
)
TODAY = date.today().isoformat()
HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) "
        "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36"
    )
}
MANIFEST: list[dict] = []
FORCE = "--force" in sys.argv

# State postal abbreviation -> FIPS, for the CDC county workbooks.
ABBR_FIPS = {
    "AL": "01", "AK": "02", "AZ": "04", "AR": "05", "CA": "06", "CO": "08",
    "CT": "09", "DE": "10", "DC": "11", "FL": "12", "GA": "13", "HI": "15",
    "IA": "19", "IL": "17", "IN": "18", "KS": "20", "KY": "21", "LA": "22",
    "MA": "25", "MD": "24", "ME": "23", "MI": "26", "MN": "27", "MO": "29",
    "MS": "28", "MT": "30", "NC": "37", "ND": "38", "NE": "31", "NH": "33",
    "NJ": "34", "NM": "35", "NV": "32", "NY": "36", "OH": "39", "OK": "40",
    "OR": "41", "PA": "42", "PR": "72", "RI": "44", "SC": "45", "SD": "46",
    "TN": "47", "TX": "48", "UT": "49", "VA": "51", "VT": "50", "WA": "53",
    "WI": "55", "WV": "54", "WY": "56",
}

# CDC county workbooks linked from the state surveillance page, 2017-2022.
COUNTY_SLUGS = [
    ("AL", "alabama"), ("AK", "alaska"), ("CO", "colorado"), ("CT", "connecticut"),
    ("DE", "delaware"), ("DC", "district-of-columbia"), ("FL", "florida"),
    ("GA", "georgia"), ("HI", "hawaii"), ("IL", "illinois"), ("IA", "iowa"),
    ("KS", "kansas"), ("KY", "kentucky"), ("LA", "louisiana"), ("MD", "maryland"),
    ("MA", "massachusetts"), ("MN", "minnesota"), ("MS", "mississippi"),
    ("MO", "missouri"), ("NE", "nebraska"), ("NH", "new-hampshire"),
    ("NJ", "new-jersey"), ("NM", "new-mexico"), ("NY", "new-york"),
    ("NC", "north-carolina"), ("OK", "oklahoma"), ("OR", "oregon"),
    ("PR", "puerto-rico"), ("SC", "south-carolina"), ("TN", "tennessee"),
    ("TX", "texas"), ("VT", "vermont"), ("VA", "virginia"), ("WA", "washington"),
    ("WV", "west-virginia"), ("WI", "wisconsin"),
]


def county_url(abbr: str, slug: str) -> str:
    if abbr == "DC":
        return (
            "https://www.cdc.gov/lead-prevention/media/district-of-columbia/"
            "DC-state-county-data-508.xlsx"
        )
    return (
        f"https://www.cdc.gov/lead-prevention/media/{slug}-data/"
        f"{abbr}-state-county-data-508.xlsx"
    )


def sha256(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for block in iter(lambda: f.read(1 << 20), b""):
            h.update(block)
    return h.hexdigest()


def record(path: Path, url: str, note: str = "") -> None:
    if any(item["file"] == str(path.relative_to(SRC)) for item in MANIFEST):
        return
    MANIFEST.append({
        "file": str(path.relative_to(SRC)),
        "url": url,
        "retrieved": TODAY,
        "bytes": path.stat().st_size,
        "sha256": sha256(path),
        "note": note,
    })


def html_body(content: bytes) -> bool:
    head = content.lstrip()[:20].lower()
    return head.startswith(b"<html") or head.startswith(b"<!doctype") or head.startswith(b"<head")


def obtain(rel: str, url: str, copy_from: Path | None = None, min_bytes: int = 50) -> Path:
    """Download url into sources/rel, or copy an earlier official file."""
    if "gva_incidents_" in rel.lower() or "gva_incidents_" in url.lower():
        raise RuntimeError("Synthetic GVA inputs are forbidden")
    path = SRC / rel
    path.parent.mkdir(parents=True, exist_ok=True)
    if path.exists() and path.stat().st_size >= min_bytes and not FORCE:
        record(path, url, "already in sources/")
        return path
    note = ""
    try:
        response = requests.get(url, headers=HEADERS, timeout=300)
        response.raise_for_status()
        if html_body(response.content):
            raise ValueError("HTML response, not a data file")
        path.write_bytes(response.content)
        note = "downloaded"
    except Exception as exc:
        if copy_from is not None and copy_from.exists():
            shutil.copyfile(copy_from, path)
            note = f"copied from prior official download after fetch failed ({exc.__class__.__name__})"
        elif path.exists() and path.stat().st_size >= min_bytes:
            note = f"kept existing file after fetch failed ({exc.__class__.__name__})"
        else:
            raise
    record(path, url, note)
    print(f"  {rel}  {path.stat().st_size:,} bytes  {note}")
    return path


def copy_official(rel: str, url: str) -> Path:
    """Copy a portal extract already saved in the book repo. Do not re-download it.

    Chicago's shooting file is part of the published r = 0.88 construction, so a
    later portal pull is not substituted for it.
    """
    src = RESEARCH / rel
    if not src.exists():
        raise FileNotFoundError(src)
    path = SRC / rel
    path.parent.mkdir(parents=True, exist_ok=True)
    if FORCE or not path.exists() or path.stat().st_size == 0:
        shutil.copyfile(src, path)
    record(path, url, "copied from the book repo's earlier official download")
    print(f"  {rel}  {path.stat().st_size:,} bytes  copied")
    return path


def acs_tables(county_fips: str, release: str = "acs2024_5yr") -> pd.DataFrame:
    """Tract population (B01003) and poverty (B17001) for one county."""
    rel = f"acs/{release}_{county_fips}.json"
    url = (
        f"https://api.censusreporter.org/1.0/data/show/{release}"
        f"?table_ids=B01003,B17001&geo_ids=140%7C05000US{county_fips}"
    )
    path = obtain(rel, url, min_bytes=1000)
    payload = json.loads(path.read_text())
    rows = []
    for geoid, values in payload["data"].items():
        if not geoid.startswith("140"):
            continue
        est = lambda table, col: (values.get(table) or {}).get("estimate", {}).get(col)
        rows.append({
            "GEOID": geoid.split("US")[1],
            "population": est("B01003", "B01003001"),
            "pov_den": est("B17001", "B17001001"),
            "poor": est("B17001", "B17001002"),
        })
    frame = pd.DataFrame(rows)
    for col in ("population", "pov_den", "poor"):
        frame[col] = pd.to_numeric(frame[col], errors="coerce")
    return frame


def gazetteer(state_fips: str) -> gpd.GeoDataFrame:
    """2020 census-tract internal points, matching ACS 2024 tract ids.

    The per-state TIGER 2020 tract zip for New York now returns an HTML page.
    The 2020 national Gazetteer is the tract-point file that still downloads.
    """
    rel = "census/2020_Gaz_tracts_national.zip"
    url = (
        "https://www2.census.gov/geo/docs/maps-data/data/gazetteer/"
        "2020_Gazetteer/2020_Gaz_tracts_national.zip"
    )
    path = obtain(rel, url, min_bytes=1000)
    frame = pd.read_csv(path, sep="\t", dtype=str, compression="zip", encoding="latin1")
    frame.columns = [col.strip() for col in frame.columns]
    frame["GEOID"] = frame["GEOID"].str.strip().str.zfill(11)
    frame = frame[frame["GEOID"].str.startswith(state_fips)].copy()
    frame["INTPTLAT"] = pd.to_numeric(frame["INTPTLAT"], errors="coerce")
    frame["INTPTLONG"] = pd.to_numeric(frame["INTPTLONG"], errors="coerce")
    return gpd.GeoDataFrame(
        frame,
        geometry=gpd.points_from_xy(frame["INTPTLONG"], frame["INTPTLAT"]),
        crs=4326,
    )


def arcgis_geojson(layer: str, where: str = "1=1", page_size: int = 1000) -> dict:
    features: list[dict] = []
    offset = 0
    pages = []
    while True:
        response = requests.get(
            layer.rstrip("/") + "/query",
            params={
                "where": where,
                "outFields": "*",
                "f": "geojson",
                "outSR": "4326",
                "resultOffset": offset,
                "resultRecordCount": page_size,
            },
            headers=HEADERS,
            timeout=180,
        )
        response.raise_for_status()
        if html_body(response.content):
            raise ValueError("HTML from ArcGIS")
        payload = response.json()
        pages.append(payload)
        batch = payload.get("features") or []
        features.extend(batch)
        if len(batch) < page_size:
            break
        offset += len(batch)
        if offset > 500_000:
            break
    return {"type": "FeatureCollection", "features": features, "pages": len(pages)}


def save_json(rel: str, url: str, payload: dict) -> Path:
    path = SRC / rel
    path.parent.mkdir(parents=True, exist_ok=True)
    # Drop the helper page count before saving the GeoJSON itself.
    body = {k: v for k, v in payload.items() if k != "pages"}
    path.write_text(json.dumps(body))
    record(path, url, "downloaded")
    print(f"  {rel}  {path.stat().st_size:,} bytes  {len(body.get('features', []))} features")
    return path


def counts_within(points: gpd.GeoDataFrame, polygons: gpd.GeoDataFrame, id_col: str) -> pd.Series:
    joined = gpd.sjoin(points, polygons[[id_col, "geometry"]], predicate="within")
    joined = joined[~joined.index.duplicated(keep="first")]
    return joined.groupby(id_col).size()


def row(place, unit, geo_id, name, lead, poverty, rate, count, population, tested,
        years, lead_measure, violence_measure, source_lead, source_violence) -> dict:
    return {
        "place": place,
        "unit": unit,
        "geo_id": geo_id,
        "name": name,
        "lead": lead,
        "poverty": poverty,
        "violence_rate": rate,
        "violence_count": count,
        "population": population,
        "tested": tested,
        "years": years,
        "lead_measure": lead_measure,
        "violence_measure": violence_measure,
        "source_lead": source_lead,
        "source_violence": source_violence,
    }


# ---------------------------------------------------------------- Chicago

CHI_LEAD = "https://data.cityofchicago.org/resource/v2z5-jyrq.csv?$limit=100000"
CHI_SHOOT = (
    "https://data.cityofchicago.org/resource/gumc-mgzr.csv"
    "?$select=date,victimization_primary,latitude,longitude,unique_id"
    "&$where=gunshot_injury_i='YES' AND date>='2019-01-01'&$limit=100000"
)
CHI_AREAS = "https://data.cityofchicago.org/resource/igwz-8jzy.geojson?$limit=100"
CHI_TRACTS = "https://www2.census.gov/geo/tiger/TIGER2020/TRACT/tl_2020_17_tract.zip"
CHI_POP = (
    "https://api.censusreporter.org/1.0/data/show/latest"
    "?table_ids=B01003&geo_ids=140%7C05000US17031"
)


def chicago() -> list[dict]:
    """77 community areas. Lead 1999-2003 tests; shootings 2021-2025.

    Population is the ACS 2024 5-year extract already used to produce r = 0.88.
    Poverty is the same tract assignment, from B17001.
    """
    lead_path = copy_official("chicago/child_lead_by_community_area.csv", CHI_LEAD)
    shoot_path = copy_official("chicago/shooting_victims_2019_present.csv", CHI_SHOOT)
    area_path = copy_official("chicago/community_areas.geojson", CHI_AREAS)
    tract_path = copy_official("chicago/tl_2020_17_tract.zip", CHI_TRACTS)
    pop_path = copy_official("chicago/acs_latest_tract_population.json", CHI_POP)
    pov = acs_tables("17031")

    areas = gpd.read_file(area_path).to_crs(26916)
    areas["geo_id"] = areas["area_numbe"].astype(int)
    lead = pd.read_csv(lead_path).set_index("community_area_number")
    years = range(1999, 2004)
    elevated = sum(lead[f"elevated_blood_lead_level_in_{year}"] for year in years)
    screened = sum(lead[f"screened_for_lead_in_{year}"] for year in years)
    areas["lead"] = areas["geo_id"].map(elevated / screened)
    areas["tested"] = areas["geo_id"].map(screened)

    pop_payload = json.loads(pop_path.read_text())
    pop_rows = [
        (geoid.split("US")[1], values["B01003"]["estimate"]["B01003001"])
        for geoid, values in pop_payload["data"].items()
        if geoid.startswith("140")
    ]
    population = pd.DataFrame(pop_rows, columns=["GEOID", "population"])
    tracts = gpd.read_file(tract_path).merge(population, on="GEOID").merge(pov, on="GEOID", how="left", suffixes=("", "_acs"))
    # The copied population file is the denominator. B17001 comes from the fresh pull.
    tracts["population"] = tracts["population"].fillna(tracts.get("population_acs"))
    tracts = tracts.to_crs(26916)
    tracts["geometry"] = tracts.geometry.representative_point()
    joined = gpd.sjoin(
        tracts[["population", "poor", "pov_den", "geometry"]],
        areas[["geo_id", "geometry"]],
        predicate="within",
    )
    areas["population"] = areas["geo_id"].map(joined.groupby("geo_id")["population"].sum())
    poverty_part = joined.dropna(subset=["poor", "pov_den"]).groupby("geo_id")[["poor", "pov_den"]].sum()
    areas["poverty"] = areas["geo_id"].map(poverty_part["poor"] / poverty_part["pov_den"])

    shootings = pd.read_csv(shoot_path)
    shootings["year"] = pd.to_datetime(shootings["date"]).dt.year
    shootings = shootings[shootings["year"].between(2021, 2025)].dropna(subset=["latitude", "longitude"])
    points = gpd.GeoDataFrame(
        shootings,
        geometry=gpd.points_from_xy(shootings["longitude"], shootings["latitude"]),
        crs=4326,
    ).to_crs(26916)
    assigned = gpd.sjoin(points, areas[["geo_id", "geometry"]], predicate="within")
    areas["shootings"] = areas["geo_id"].map(assigned.groupby("geo_id").size()).fillna(0)
    areas["rate"] = areas["shootings"] / areas["population"] / 5 * 10_000
    print(f"  Chicago areas {len(areas)} shootings assigned {int(areas.shootings.sum())} of {len(shootings)}")
    years_label = "lead 1999-2003; shootings 2021-2025; poverty ACS 2020-2024"
    lead_m = "Share of screened children under 6 with an elevated blood-lead test, counts summed over 1999-2003"
    viol_m = "Gunshot-injury victims per 10,000 residents per year, 2021-2025"
    out = []
    for rec in areas.itertuples():
        out.append(row(
            "Chicago", "community area", str(rec.geo_id), str(rec.community).title(),
            rec.lead, rec.poverty, rec.rate, rec.shootings, rec.population, rec.tested,
            years_label, lead_m, viol_m, CHI_LEAD, "https://data.cityofchicago.org/d/gumc-mgzr",
        ))
    return out


# ---------------------------------------------------------------- Philadelphia

PHL_LEAD = (
    "https://phl.carto.com/api/v2/sql?filename=child_blood_lead_levels_by_ct"
    "&format=geojson&q=SELECT+*+FROM+child_blood_lead_levels_by_ct&skipfields=cartodb_id"
)
PHL_SHOOT = (
    "https://phl.carto.com/api/v2/sql?format=csv&q=SELECT%20objectid,%20date_,%20fatal,"
    "%20officer_involved,%20ST_X(the_geom)%20lon,%20ST_Y(the_geom)%20lat"
    "%20FROM%20shootings%20WHERE%20date_>='2019-01-01'"
)


def philadelphia() -> list[dict]:
    lead_path = copy_official("philadelphia/child_blood_lead_levels_by_ct.geojson", PHL_LEAD)
    shoot_path = copy_official("philadelphia/shooting_victims_2019_present.csv", PHL_SHOOT)
    acs = acs_tables("42101")
    areas = gpd.read_file(lead_path)
    areas["GEOID"] = areas["census_tract"].astype(str)
    areas = areas.merge(acs, on="GEOID", how="left")
    areas = areas[(areas["data_redacted"] != True) & areas["num_screen"].gt(0)]  # noqa: E712
    areas["lead"] = areas["num_bll_5plus"] / areas["num_screen"]
    areas["poverty"] = areas["poor"] / areas["pov_den"]
    shootings = pd.read_csv(shoot_path)
    shootings["year"] = pd.to_datetime(shootings["date_"]).dt.year
    shootings = shootings[
        shootings["year"].between(2019, 2025) & shootings["officer_involved"].ne("Y")
    ].dropna(subset=["lat", "lon"])
    points = gpd.GeoDataFrame(
        shootings, geometry=gpd.points_from_xy(shootings["lon"], shootings["lat"]), crs=4326
    ).to_crs(3857)
    polys = areas.to_crs(3857)
    polys["shootings"] = polys["GEOID"].map(counts_within(points, polys, "GEOID")).fillna(0)
    n_years = 7
    polys["rate"] = polys["shootings"] / polys["population"] / n_years * 10_000
    print(f"  Philadelphia tracts kept {len(polys)} shootings {int(polys.shootings.sum())}")
    years_label = "lead 2013-2015; shootings 2019-2025; poverty ACS 2020-2024"
    lead_m = "Share of screened children with blood lead at least 5 mcg/dL; redacted tracts dropped"
    viol_m = "Shooting victims per 10,000 residents per year; officer-involved records excluded"
    out = []
    for rec in polys.itertuples():
        out.append(row(
            "Philadelphia", "census tract", rec.GEOID, rec.GEOID,
            rec.lead, rec.poverty, rec.rate, rec.shootings, rec.population, rec.num_screen,
            years_label, lead_m, viol_m,
            "https://opendataphilly.org/datasets/philadelphia-child-blood-lead-levels/",
            "https://opendataphilly.org/datasets/shooting-victims/",
        ))
    return out


# ---------------------------------------------------------------- New York City

NYC_LEAD = "https://raw.githubusercontent.com/nychealth/EHDP-data/production/indicators/data/2216.json"
NYC_NTA = "https://raw.githubusercontent.com/nychealth/EHDP-data/production/geography/NTA2010.topo.json"
NYC_SHOOT = "https://data.cityofnewyork.us/resource/833y-fsy8.csv?$where=occur_date>='2019-01-01'&$limit=100000"
NYC_COUNTIES = ["36005", "36047", "36061", "36081", "36085"]


def new_york() -> list[dict]:
    lead_path = copy_official("new_york/child_lead_nta.json", NYC_LEAD)
    nta_path = copy_official("new_york/nta2010.topo.json", NYC_NTA)
    shoot_path = copy_official("new_york/shooting_victims_2019_present.csv", NYC_SHOOT)
    gaz = gazetteer("36")
    acs = pd.concat([acs_tables(county) for county in NYC_COUNTIES], ignore_index=True)
    points = gaz.merge(acs, on="GEOID", how="inner")

    raw = json.loads(lead_path.read_text())
    lead = pd.DataFrame(raw)
    lead = lead[(lead["MeasureID"] == 888) & (lead["TimePeriodID"] == 236) & (lead["GeoType"] == "NTA2010")]
    lead = lead[["GeoID", "Value"]].rename(columns={"Value": "per_1000"})
    lead["GeoID"] = lead["GeoID"].astype(int)
    # Values are children under 6 at or above 5 mcg/dL per 1,000 tested (EHDP measure 888, 2011-15).
    lead["lead"] = lead["per_1000"] / 1000.0

    areas = gpd.read_file(nta_path).set_crs(4326)
    areas["GeoID"] = areas["GEOCODE"].astype(int)
    areas = areas.merge(lead, on="GeoID", how="inner")
    areas_p = areas.to_crs(3857)
    pts = points.to_crs(3857)
    joined = gpd.sjoin(pts[["population", "poor", "pov_den", "geometry"]], areas_p[["GeoID", "geometry"]], predicate="within")
    joined = joined[~joined.index.duplicated(keep="first")]
    grouped = joined.groupby("GeoID")[["population", "poor", "pov_den"]].sum()
    areas = areas.merge(grouped, on="GeoID", how="left")
    areas["poverty"] = areas["poor"] / areas["pov_den"]

    shootings = pd.read_csv(shoot_path, low_memory=False)
    shootings["year"] = pd.to_datetime(shootings["occur_date"]).dt.year
    shootings = shootings[shootings["year"].between(2019, 2025)].dropna(subset=["latitude", "longitude"])
    shot_pts = gpd.GeoDataFrame(
        shootings,
        geometry=gpd.points_from_xy(shootings["longitude"], shootings["latitude"]),
        crs=4326,
    ).to_crs(3857)
    areas_p = areas.to_crs(3857)
    areas_p["shootings"] = areas_p["NTACode"].map(counts_within(shot_pts, areas_p, "NTACode")).fillna(0)
    areas = areas.merge(areas_p[["NTACode", "shootings"]], on="NTACode", how="left")
    areas["rate"] = areas["shootings"] / areas["population"] / 7 * 10_000
    print(f"  New York NTAs {len(areas)} shootings {int(areas.shootings.sum())} per-1000 median {lead.per_1000.median():.1f}")
    years_label = "lead 2011-2015; shootings 2019-2025; poverty ACS 2020-2024"
    lead_m = "Children under 6 with blood lead at least 5 mcg/dL, as a share of those tested (published per 1,000)"
    viol_m = "NYPD shooting victims per 10,000 residents per year"
    out = []
    for rec in areas.itertuples():
        out.append(row(
            "New York City", "2010 neighborhood tabulation area", rec.NTACode, rec.GEONAME,
            rec.lead, rec.poverty, rec.rate, rec.shootings, rec.population, np.nan,
            years_label, lead_m, viol_m,
            NYC_LEAD, "https://data.cityofnewyork.us/d/833y-fsy8",
        ))
    return out


# ---------------------------------------------------------------- Detroit

DET_LEAD = (
    "https://services2.arcgis.com/HsXtOCMp1Nis1Ogr/arcgis/rest/services/"
    "LeadBloodLevels_2017_byTract_20181129/FeatureServer/0"
)
DET_SHOOT = (
    "https://services2.arcgis.com/qvkbeam7Wirps6zC/arcgis/rest/services/"
    "DPD_Non_Fatal_Shooting_Offenses_Victims_Confirmed/FeatureServer/0"
)
DET_PLACE = "https://www2.census.gov/geo/tiger/TIGER2020/PLACE/tl_2020_26_place.zip"


def detroit() -> list[dict]:
    lead_fc = arcgis_geojson(DET_LEAD, where="GEOID10 LIKE '26163%'")
    lead_path = save_json("detroit/lead_2017_wayne.geojson", DET_LEAD, lead_fc)
    shoot_fc = arcgis_geojson(DET_SHOOT)
    shoot_path = save_json("detroit/nonfatal_shootings.geojson", DET_SHOOT, shoot_fc)
    place_path = obtain("detroit/tl_2020_26_place.zip", DET_PLACE, min_bytes=1000)
    # 2017 lead tracts are 2010 geography. ACS 2024 tracts are 2020 geography,
    # so poverty and population are summed from 2020-tract internal points that
    # fall inside each 2010 lead tract.
    acs = acs_tables("26163")
    gaz = gazetteer("26")

    lead = gpd.read_file(lead_path)
    lead["GEOID"] = lead["GEOID10"].astype(str).str.replace(r"\.0$", "", regex=True).str.zfill(11)
    places = gpd.read_file(place_path)
    city = places[places["NAME"].str.upper() == "DETROIT"]
    if city.empty:
        raise RuntimeError("Detroit place polygon not in TIGER 2020 place file")
    city = city.to_crs(3857)
    lead_p = lead.to_crs(3857)
    lead_p["_pt"] = lead_p.geometry.representative_point()
    inside = gpd.sjoin(
        lead_p.set_geometry("_pt")[["GEOID", "_pt"]].set_crs(3857),
        city[["geometry"]],
        predicate="within",
    )
    lead = lead[lead["GEOID"].isin(set(inside["GEOID"]))].copy()
    pts = gaz.merge(acs, on="GEOID", how="inner").to_crs(3857)
    lead_p = lead.to_crs(3857)
    joined = gpd.sjoin(
        pts[["population", "poor", "pov_den", "geometry"]],
        lead_p[["GEOID", "geometry"]],
        predicate="within",
    )
    joined = joined[~joined.index.duplicated(keep="first")]
    grouped = joined.groupby("GEOID")[["population", "poor", "pov_den"]].sum()
    lead = lead.merge(grouped, on="GEOID", how="left")
    tested = pd.to_numeric(lead["Under6CntTested"], errors="coerce")
    elevated = pd.to_numeric(lead["Under6EBLL"], errors="coerce")
    lead["tested"] = tested
    lead["lead"] = elevated / tested
    lead.loc[tested.lt(6) | tested.isna() | elevated.isna(), "lead"] = np.nan
    lead["poverty"] = lead["poor"] / lead["pov_den"]

    shootings = gpd.read_file(shoot_path)
    if "DATE" in shootings.columns:
        numeric_date = pd.to_numeric(shootings["DATE"], errors="coerce")
        if numeric_date.notna().any() and numeric_date.median() > 10**11:
            shootings["year"] = pd.to_datetime(numeric_date, unit="ms", errors="coerce").dt.year
        else:
            shootings["year"] = pd.to_datetime(shootings["DATE"], errors="coerce").dt.year
    else:
        shootings["year"] = np.nan
    # Two 2006 timestamps sit in a file that is otherwise 2014-2016.
    shootings = shootings[shootings["year"].between(2014, 2017)]
    year_min = int(shootings["year"].min()) if shootings["year"].notna().any() else None
    year_max = int(shootings["year"].max()) if shootings["year"].notna().any() else None
    if year_min and year_max:
        shootings = shootings[shootings["year"].between(year_min, year_max)]
        n_years = year_max - year_min + 1
        shot_years = f"{year_min}-{year_max}"
    else:
        n_years = 4
        shot_years = "2014-2017 (dataset vintage; dates unparsed)"
    shot_pts = shootings.to_crs(3857)
    polys = lead.to_crs(3857)
    polys["shootings"] = polys["GEOID"].map(counts_within(shot_pts, polys, "GEOID")).fillna(0)
    polys["rate"] = polys["shootings"] / polys["population"] / n_years * 10_000
    print(f"  Detroit tracts {len(polys)} with lead {polys.lead.notna().sum()} shootings {int(polys.shootings.sum())} years {shot_years}")
    years_label = f"lead 2017 (>=4.5 mcg/dL, under 6); nonfatal shootings {shot_years}; poverty ACS 2020-2024"
    lead_m = "Share of tested children under 6 with blood lead above 4.5 mcg/dL; cells under 6 tests dropped"
    viol_m = "Confirmed nonfatal shooting victims per 10,000 residents per year (fatal shootings are not in this file)"
    out = []
    for rec in polys.itertuples():
        out.append(row(
            "Detroit", "2010 census tract", rec.GEOID, rec.GEOID,
            rec.lead, rec.poverty, rec.rate, rec.shootings, rec.population, rec.tested,
            years_label, lead_m, viol_m,
            "https://detroitdata.org/dataset/leadbloodlevels-2017-bytract-20181129",
            "https://data.detroitmi.gov/datasets/detroitmi::dpd-non-fatal-shooting-offenses-victims-confirmed",
        ))
    return out


# ---------------------------------------------------------------- Milwaukee

MKE_LEAD = (
    "https://services1.arcgis.com/5ly0cVV70qsN8Soc/arcgis/rest/services/"
    "Childhood_Lead_Poisoning/FeatureServer/0"
)
MKE_CRIME = (
    "https://data.milwaukee.gov/dataset/5a537f5c-10d7-40a2-9b93-3527a4c89fbd/"
    "resource/395db729-a30a-4e53-ab66-faeb5e1899c8/download/wibrarchive.csv"
)


def milwaukee() -> list[dict]:
    lead_fc = arcgis_geojson(MKE_LEAD)
    lead_path = save_json("milwaukee/childhood_lead_tracts.geojson", MKE_LEAD, lead_fc)
    crime_path = obtain("milwaukee/wibrarchive.csv", MKE_CRIME, min_bytes=1_000_000)
    acs = acs_tables("55079")
    areas = gpd.read_file(lead_path)
    areas["GEOID"] = areas["GEOID"].astype(str).str.replace(r"\.0$", "", regex=True).str.zfill(11)
    tested = pd.to_numeric(areas["TESTED"], errors="coerce")
    poisoned = pd.to_numeric(areas["POISONED"], errors="coerce")
    areas["tested"] = tested
    areas["lead"] = poisoned / tested
    areas.loc[tested.lt(6) | tested.isna() | poisoned.isna(), "lead"] = np.nan
    areas = areas.merge(acs, on="GEOID", how="left")
    match = areas["population"].notna().mean()
    print(f"  Milwaukee ACS geoid match {match:.2f}")
    if match < 0.5:
        gaz = gazetteer("55")
        pts = gaz.merge(acs, on="GEOID", how="inner").to_crs(3857)
        polys = areas.to_crs(3857)
        joined = gpd.sjoin(pts[["population", "poor", "pov_den", "geometry"]], polys[["GEOID", "geometry"]], predicate="within")
        joined = joined[~joined.index.duplicated(keep="first")]
        grouped = joined.groupby("GEOID")[["population", "poor", "pov_den"]].sum()
        areas = areas.drop(columns=[c for c in ("population", "poor", "pov_den") if c in areas.columns])
        areas = areas.merge(grouped, on="GEOID", how="left")
    areas["poverty"] = areas["poor"] / areas["pov_den"]

    usecols = ["Case_Number", "Incident_Date", "Offense_All", "Address_Longitude", "Address_Latitude", "Weapon_Used_All"]
    kept = []
    for chunk in pd.read_csv(crime_path, usecols=usecols, chunksize=250_000, low_memory=False):
        chunk["year"] = pd.to_datetime(chunk["Incident_Date"], errors="coerce").dt.year
        chunk = chunk[chunk["year"].between(2018, 2021)]
        weapon = chunk["Weapon_Used_All"].fillna("").str.upper()
        offense = chunk["Offense_All"].fillna("")
        gun = weapon.str.contains("HANDGUN|FIREARM|RIFLE|SHOTGUN", regex=True)
        violent = offense.str.contains(r"(?:^|;)(?:09A|13A)(?:;|$)", regex=True)
        chunk = chunk[gun & violent]
        kept.append(chunk)
    incidents = pd.concat(kept, ignore_index=True) if kept else pd.DataFrame(columns=usecols)
    incidents = incidents.dropna(subset=["Address_Latitude", "Address_Longitude"])
    incidents = incidents.drop_duplicates("Case_Number")
    points = gpd.GeoDataFrame(
        incidents,
        geometry=gpd.points_from_xy(incidents["Address_Longitude"], incidents["Address_Latitude"]),
        crs=4326,
    ).to_crs(3857)
    polys = areas.to_crs(3857)
    polys["shootings"] = polys["GEOID"].map(counts_within(points, polys, "GEOID")).fillna(0)
    polys["rate"] = polys["shootings"] / polys["population"] / 4 * 10_000
    print(f"  Milwaukee tracts {len(polys)} lead {polys.lead.notna().sum()} firearm incidents {len(incidents)}")
    years_label = "lead 2018-2021; firearm homicide and aggravated assault 2018-2021; poverty ACS 2020-2024"
    lead_m = "Share of tested children under 6 counted as lead poisoned by Wisconsin DHS; tests under 6 dropped"
    viol_m = "NIBRS 09A and 13A incidents with a firearm weapon, per 10,000 residents per year (one row per case)"
    out = []
    for rec in polys.itertuples():
        out.append(row(
            "Milwaukee", "census tract", rec.GEOID, rec.GEOID,
            rec.lead, rec.poverty, rec.rate, rec.shootings, rec.population, rec.tested,
            years_label, lead_m, viol_m,
            "https://www.arcgis.com/home/item.html?id=0d81d3d471734d769aa09a091fc6dfd9",
            MKE_CRIME,
        ))
    return out


# ---------------------------------------------------------------- Minneapolis

MN_LEAD = "https://mndata.web.health.state.mn.us/lead/data_download.html"
MN_PLACE = "https://www2.census.gov/geo/tiger/TIGER2020/PLACE/tl_2020_27_place.zip"
MN_TRACT = "https://www2.census.gov/geo/tiger/TIGER2020/TRACT/tl_2020_27_tract.zip"
MN_SHOTS = "https://services.arcgis.com/afSMGVsC7QlRK1kZ/arcgis/rest/services/{name}/FeatureServer/0"


def minneapolis_lead_table(html_path: Path) -> pd.DataFrame:
    text = html_path.read_text(errors="replace")
    decoder = json.JSONDecoder()
    rows = []
    key = '["map_elevated_tract"'
    idx = 0
    while True:
        start = text.find(key, idx)
        if start < 0:
            break
        rec, end = decoder.raw_decode(text[start:])
        idx = start + end
        if rec[6] != "Census tract":
            continue
        if "5+" not in str(rec[10]):
            continue
        try:
            elevated = float(rec[15])
            tested = float(rec[16])
        except (TypeError, ValueError):
            continue  # "1-4" and other suppressed cells; the printed percent is not the tract rate
        if tested <= 0:
            continue
        rows.append({
            "GEOID": str(rec[7]).zfill(11),
            "lead": elevated / tested,
            "tested": tested,
        })
    return pd.DataFrame(rows).drop_duplicates("GEOID")


def minneapolis_shots() -> tuple[gpd.GeoDataFrame, list[int]]:
    """The layer named Shots_Fired_2020 is the full multi-year file.

    Shots_Fired_2021 and Shots_Fired return the same features. Later yearly
    layers repeat rows already in that file, so only this one extract is used.
    """
    name = "Shots_Fired_2020"
    layer = MN_SHOTS.format(name=name)
    rel = f"minneapolis/{name}.geojson"
    path = SRC / rel
    if not path.exists() or path.stat().st_size < 1000 or FORCE:
        collection = arcgis_geojson(layer)
        save_json(rel, layer, collection)
    else:
        record(path, layer, "already in sources/")
    frame = gpd.read_file(path)
    if "Year" in frame.columns:
        frame["year"] = pd.to_numeric(frame["Year"], errors="coerce")
    else:
        frame["year"] = pd.to_datetime(frame["Response_Date"], errors="coerce", unit="ms").dt.year
    frame = frame[frame["year"].between(2020, 2024)].copy()
    if "Master_Incident_Number" in frame.columns:
        frame = frame.drop_duplicates("Master_Incident_Number")
    years_used = sorted(frame["year"].dropna().astype(int).unique().tolist())
    print(f"  Minneapolis shots-fired rows {len(frame)} years {years_used}")
    shots = gpd.GeoDataFrame(frame[["year", "geometry"]], geometry="geometry", crs=4326)
    return shots, years_used


def obtain_page(rel: str, url: str, min_bytes: int = 1000) -> Path:
    """Save a web page. The Minnesota lead table is embedded in the download HTML."""
    path = SRC / rel
    path.parent.mkdir(parents=True, exist_ok=True)
    if path.exists() and path.stat().st_size >= min_bytes and not FORCE:
        record(path, url, "already in sources/")
        return path
    response = requests.get(url, headers=HEADERS, timeout=180)
    response.raise_for_status()
    path.write_bytes(response.content)
    record(path, url, "downloaded")
    print(f"  {rel}  {path.stat().st_size:,} bytes  downloaded")
    return path


def minneapolis() -> list[dict]:
    html_path = obtain_page("minneapolis/mdh_lead_data_download.html", MN_LEAD, min_bytes=100_000)
    lead = minneapolis_lead_table(html_path)
    place_path = obtain("minneapolis/tl_2020_27_place.zip", MN_PLACE, min_bytes=1000)
    tract_path = obtain("minneapolis/tl_2020_27_tract.zip", MN_TRACT, min_bytes=1000)
    acs = acs_tables("27053")
    places = gpd.read_file(place_path)
    city = places[places["NAME"].str.lower() == "minneapolis"]
    if city.empty:
        raise RuntimeError("Minneapolis polygon missing")
    tracts = gpd.read_file(tract_path)
    tracts = tracts[tracts["GEOID"].isin(set(lead["GEOID"]))]
    tracts = tracts.to_crs(3857)
    tracts["_pt"] = tracts.geometry.representative_point()
    inside = gpd.sjoin(
        tracts.set_geometry("_pt").set_crs(3857)[["GEOID", "_pt"]],
        city.to_crs(3857)[["geometry"]],
        predicate="within",
    )
    city_ids = set(inside["GEOID"])
    lead = lead[lead["GEOID"].isin(city_ids)].merge(acs, on="GEOID", how="left")
    lead["poverty"] = lead["poor"] / lead["pov_den"]
    shots, years_used = minneapolis_shots()
    n_years = len(years_used) if years_used else 1
    polys = tracts[tracts["GEOID"].isin(city_ids)].to_crs(3857)
    polys["shootings"] = polys["GEOID"].map(counts_within(shots.to_crs(3857), polys, "GEOID")).fillna(0)
    polys = polys.merge(lead[["GEOID", "lead", "poverty", "population", "tested"]], on="GEOID", how="left")
    polys["rate"] = polys["shootings"] / polys["population"] / n_years * 10_000
    shot_label = f"{min(years_used)}-{max(years_used)}" if years_used else "unknown"
    print(f"  Minneapolis tracts {len(polys)} lead {polys.lead.notna().sum()} shots {int(polys.shootings.sum())} years {years_used}")
    years_label = f"lead 2020-2024 (>=5 mcg/dL); shots-fired calls {shot_label}; poverty ACS 2020-2024"
    lead_m = "Share of tested children with blood lead at least 5 mcg/dL; MDH suppressed counts (shown as 1-4) dropped"
    viol_m = "Minneapolis shots-fired calls per 10,000 residents per year"
    out = []
    for rec in polys.itertuples():
        out.append(row(
            "Minneapolis", "census tract", rec.GEOID, rec.GEOID,
            rec.lead, rec.poverty, rec.rate, rec.shootings, rec.population, rec.tested,
            years_label, lead_m, viol_m,
            MN_LEAD,
            "https://services.arcgis.com/afSMGVsC7QlRK1kZ/arcgis/rest/services/Shots_Fired_2020/FeatureServer",
        ))
    return out


# ---------------------------------------------------------------- States

CDC_NATIONAL = (
    "https://www.cdc.gov/lead-prevention/media/files/2025/08/2017-2022-cbls-national-data-508-1.xlsx"
)
CDC_HOM = "https://data.cdc.gov/resource/fpsi-y8tj.csv?$limit=5000&intent=FA_Homicide"
SAIPE_URL = "https://www2.census.gov/programs-surveys/saipe/datasets/{y}/{y}-state-and-county/est{yy}all.txt"


def to_number(series: pd.Series) -> pd.Series:
    cleaned = (
        series.astype(str)
        .str.replace("%", "", regex=False)
        .str.replace(",", "", regex=False)
        .str.strip()
        .replace({"-": np.nan, "—": np.nan, "SD": np.nan, "nan": np.nan, "None": np.nan, "*": np.nan, "": np.nan})
    )
    return pd.to_numeric(cleaned, errors="coerce")


def find_col(frame: pd.DataFrame, *need: str, start: str = "") -> str:
    for col in frame.columns:
        text = str(col)
        if start and not text.startswith(start):
            continue
        if all(part in text for part in need):
            return col
    raise KeyError(need)


def saipe_state_rates(year: int) -> pd.DataFrame:
    yy = f"{year % 100:02d}"
    path = obtain(
        f"saipe/est{yy}all.txt",
        SAIPE_URL.format(y=year, yy=yy),
        min_bytes=10_000,
    )
    rows = []
    for line in path.read_text(errors="replace").splitlines():
        parts = line.split()
        if len(parts) < 8 or parts[1] != "0":
            continue
        rows.append({"state_fips": parts[0].zfill(2), "poverty": float(parts[5]) / 100.0})
    return pd.DataFrame(rows)


def states() -> list[dict]:
    """States: CDC childhood lead 2019-2021 (>=5 mcg/dL) vs CDC firearm homicide 2019-2021."""
    lead_path = obtain(
        "united_states/cdc_cbls_national_2017_2022.xlsx",
        CDC_NATIONAL,
        copy_from=SRC / "cdc_cbls_national_2017_2022.xlsx" if (SRC / "cdc_cbls_national_2017_2022.xlsx").exists() else None,
        min_bytes=10_000,
    )
    if lead_path.name != "cdc_cbls_national_2017_2022.xlsx" and not (SRC / "united_states/cdc_cbls_national_2017_2022.xlsx").exists():
        pass
    hom_path = obtain("united_states/cdc_FA_Homicide.csv", CDC_HOM, min_bytes=1000)
    poverty = pd.concat(
        [saipe_state_rates(year).assign(year=year) for year in (2019, 2020, 2021)],
        ignore_index=True,
    )
    poverty = poverty.groupby("state_fips", as_index=False)["poverty"].mean()

    raw = pd.read_excel(lead_path, header=2)
    # Footnotes are glued to the year: * = not CDC-funded that year, ‡ = partial submission.
    raw["year"] = to_number(raw["Year"].astype(str).str.replace(r"\D", "", regex=True))
    raw = raw.dropna(subset=["State"])
    raw["state"] = raw["State"].astype(str).str.strip()
    raw = raw[~raw["state"].str.lower().isin({"nan", "state", ""})]
    tested_col = find_col(raw, "Number of Children Tested")
    elev_col = find_col(raw, "Confirmed BLLs ≥5", start="Number")
    raw["tested"] = to_number(raw[tested_col])
    raw["elevated"] = to_number(raw[elev_col])
    raw["plain_year"] = raw["Year"].astype(str).str.fullmatch(r"\d{4}")
    window = raw[raw["year"].isin([2019, 2020, 2021])].copy()
    # A state-year can appear once as a plain year and again with a footnote mark.
    window = window.sort_values("plain_year", ascending=False)
    window = window.drop_duplicates(["state", "year"], keep="first")
    lead_rows = []
    for name, group in window.groupby("state"):
        if name in {"nan", "State", "U.S. Totals"} or "total" in name.lower():
            continue
        if group["year"].nunique() < 3 or group["tested"].isna().any() or group["elevated"].isna().any():
            continue
        if group["tested"].sum() <= 0:
            continue
        lead_rows.append({
            "state": name,
            "lead": group["elevated"].sum() / group["tested"].sum(),
            "tested": group["tested"].sum(),
        })
    lead = pd.DataFrame(lead_rows)

    hom = pd.read_csv(hom_path)
    hom = hom[hom["intent"].eq("FA_Homicide") & hom["period"].isin(["2019", "2020", "2021"])].copy()
    hom["count"] = to_number(hom["count_sup"])
    hom["rate"] = to_number(hom["rate"])
    hom.loc[hom["rate"] < 0, "rate"] = np.nan
    hom["state_fips"] = hom["geoid"].astype(str).str.replace(r"\.0$", "", regex=True).str.zfill(2)
    hom_rows = []
    for (name, fips), group in hom.groupby(["name", "state_fips"]):
        if len(group) < 3 or group["count"].isna().any() or group["rate"].isna().any():
            continue
        if (group["rate"] <= 0).any():
            continue
        population = group["count"] / group["rate"] * 100_000
        rate = group["count"].sum() / population.sum() * 100_000
        hom_rows.append({"state": name, "state_fips": fips, "violence_rate": rate, "violence_count": group["count"].sum()})
    homicide = pd.DataFrame(hom_rows)
    merged = lead.merge(homicide, on="state", how="inner").merge(poverty, on="state_fips", how="inner")
    print(f"  States in lead/homicide/poverty overlap {len(merged)}")
    years_label = "lead 2019-2021 (>=5 mcg/dL); firearm homicide 2019-2021; poverty SAIPE 2019-2021 mean"
    lead_m = "Share of tested children under 72 months with a confirmed blood lead level of at least 5 mcg/dL; counts summed over 2019-2021"
    viol_m = "CDC firearm homicide deaths per 100,000 per year, pooled 2019-2021 (crude)"
    out = []
    for rec in merged.itertuples():
        out.append(row(
            "United States, states", "state", rec.state_fips, rec.state,
            rec.lead, rec.poverty, rec.violence_rate, rec.violence_count, np.nan, rec.tested,
            years_label, lead_m, viol_m,
            "https://www.cdc.gov/lead-prevention/php/data/national-surveillance-data.html",
            "https://data.cdc.gov/resource/fpsi-y8tj",
        ))
    return out


# ---------------------------------------------------------------- Counties

def parse_county_workbook(path: Path, abbr: str) -> pd.DataFrame:
    state_fips = ABBR_FIPS[abbr]
    frames = []
    xl = pd.ExcelFile(path)
    for sheet in xl.sheet_names:
        if not str(sheet).isdigit():
            continue
        year = int(sheet)
        if year not in (2019, 2020, 2021):
            continue
        frame = pd.read_excel(xl, sheet_name=sheet, header=1)
        if "County FIPS" not in frame.columns and "County Name" not in frame.columns:
            continue
        fips_col = "County FIPS" if "County FIPS" in frame.columns else frame.columns[0]
        name_col = "County Name" if "County Name" in frame.columns else frame.columns[1]
        tested_col = find_col(frame, "Number of Children Tested")
        elev_col = find_col(frame, "Confirmed BLLs ≥5", start="Number")
        token = frame[fips_col].astype(str).str.replace(r"\.0$", "", regex=True).str.strip()
        fips = token.map(lambda value: value.zfill(5) if value.isdigit() and len(value) > 3 else state_fips + value.zfill(3))
        part = pd.DataFrame({
            "county_fips": token,
            "name": frame[name_col].astype(str).str.strip(),
            "tested": to_number(frame[tested_col]),
            "elevated": to_number(frame[elev_col]),
            "year": year,
            "fips": fips,
        })
        part = part[~part["name"].str.lower().isin(["nan", "county name", "total"])]
        part["state_fips"] = state_fips
        frames.append(part)
    if not frames:
        return pd.DataFrame()
    return pd.concat(frames, ignore_index=True)


def counties() -> list[dict]:
    """County lead from CDC state workbooks. Homicide is joined only if a WONDER extract is present."""
    frames = []
    for abbr, slug in COUNTY_SLUGS:
        url = county_url(abbr, slug)
        rel = f"cdc_county/{abbr}-state-county-data-508.xlsx"
        try:
            path = obtain(rel, url, min_bytes=5_000)
        except Exception as exc:
            print(f"  county {abbr} not downloaded ({exc.__class__.__name__})")
            continue
        try:
            frames.append(parse_county_workbook(path, abbr))
        except Exception as exc:
            print(f"  county {abbr} parse failed ({exc})")
    if not frames:
        print("  no county lead workbooks")
        return []
    long = pd.concat(frames, ignore_index=True)
    long.to_csv(HERE / "county_lead_long.csv", index=False)
    rows = []
    for fips, group in long.groupby("fips"):
        # WONDER underlying-cause file used here ends in 2020, so the county
        # window is 2019-2020 rather than the 2019-2021 state window.
        if group["tested"].isna().any() or group["elevated"].isna().any() or set(group["year"]) < {2019, 2020}:
            continue
        group = group[group["year"].isin([2019, 2020])]
        if group["tested"].sum() <= 0:
            continue
        rows.append({
            "fips": fips,
            "name": group["name"].iloc[0],
            "state_fips": group["state_fips"].iloc[0],
            "lead": group["elevated"].sum() / group["tested"].sum(),
            "tested": group["tested"].sum(),
        })
    lead = pd.DataFrame(rows)
    print(f"  counties with unsuppressed lead in both 2019 and 2020: {len(lead)}")

    wonder = SRC / "united_states" / "wonder_county_firearm_homicide.csv"
    if not wonder.exists():
        print("  county firearm homicide file not present; county correlation skipped")
        (HERE / "county_lead_ready.csv").write_text(lead.to_csv(index=False))
        return []
    record(
        wonder,
        "https://wonder.cdc.gov/ucd-icd10.html",
        "CDC WONDER Underlying Cause of Death 1999-2020, interactive results: injury intent homicide, mechanism firearm, years 2019 and 2020, grouped by county. Counts under 10 are suppressed by WONDER and are not in this file.",
    )
    raw_wonder = wonder.with_name("wonder_county_firearm_homicide_raw.txt")
    if raw_wonder.exists():
        record(raw_wonder, "https://wonder.cdc.gov/ucd-icd10.html", "raw result lines behind the county homicide csv")
    hom = pd.read_csv(wonder, dtype={"fips": str})
    hom["fips"] = hom["fips"].str.zfill(5)
    hom = hom.rename(columns={"name": "wonder_name"})
    # Published crude rate uses the two July 1 populations as the denominator, so it is the average annual rate.
    hom["violence_rate"] = hom["violence_count"] / hom["population_two_year"] * 100_000
    poverty_parts = []
    for year in (2019, 2020):
        yy = f"{year % 100:02d}"
        path = SRC / "saipe" / f"est{yy}all.txt"
        if not path.exists():
            continue
        for line in path.read_text(errors="replace").splitlines():
            parts = line.split()
            if len(parts) < 8 or parts[1] == "0":
                continue
            try:
                poverty_rate = float(parts[5]) / 100.0
            except ValueError:
                continue
            poverty_parts.append({
                "fips": parts[0].zfill(2) + parts[1].zfill(3),
                "year": year,
                "poverty": poverty_rate,
            })
    poverty = pd.DataFrame(poverty_parts)
    poverty = poverty.groupby("fips").filter(lambda g: g["year"].nunique() == 2)
    poverty = poverty.groupby("fips", as_index=False)["poverty"].mean()
    merged = lead.merge(hom, on="fips", how="inner").merge(poverty, on="fips", how="inner")
    print(f"  counties in lead/homicide/poverty overlap {len(merged)}")
    years_label = "lead 2019-2020 (>=5 mcg/dL); firearm homicide 2019-2020; poverty SAIPE 2019-2020 mean"
    out = []
    for rec in merged.itertuples():
        out.append(row(
            "United States, counties", "county", rec.fips, f"{rec.name}, {rec.state_fips}",
            rec.lead, rec.poverty, rec.violence_rate, getattr(rec, "violence_count", np.nan),
            np.nan, rec.tested, years_label,
            "Share of tested children under 72 months with confirmed blood lead at least 5 mcg/dL; a county is kept only when both 2019 and 2020 are unsuppressed",
            "CDC WONDER firearm homicide deaths per 100,000 per year, 2019-2020 pooled (injury intent homicide, firearm mechanism). Counties with fewer than 10 deaths are suppressed and omitted",
            "https://www.cdc.gov/lead-prevention/php/data/state-surveillance-data.html",
            "https://wonder.cdc.gov/",
        ))
    return out


def baltimore_reason() -> str:
    path = RESEARCH / "baltimore" / "child_lead_by_csa.geojson"
    if not path.exists():
        return "Baltimore: the earlier CSA lead file is not on disk, and no replacement tract table was found."
    payload = json.loads(path.read_text())
    cols = [f"ebll{year}" for year in range(10, 20)]
    nonzero = 0
    zero_cells = 0
    cells = 0
    for feature in payload["features"]:
        props = feature["properties"]
        values = [props.get(col) for col in cols]
        cells += len(values)
        zero_cells += sum(value == 0 for value in values)
        if any(value not in (0, None) for value in values):
            nonzero += 1
    return (
        f"Baltimore: the BNIA / Open Baltimore CSA layer (ebll10–ebll19, 55 areas) has "
        f"{zero_cells} zeros out of {cells} year-cells and only {nonzero} areas with any positive value. "
        "That is not a usable citywide series of tested-child shares. Maryland's machine-readable "
        "lead tables found in this pass are county totals, not neighborhoods."
    )


def fixed_skips() -> list[dict]:
    return [
        {"place": "Baltimore", "reason": baltimore_reason()},
        {
            "place": "Cleveland",
            "reason": (
                "Cleveland: Cuyahoga County Board of Health publishes census-tract elevated-lead "
                "maps as PDFs, and Healthy Northeast Ohio publishes a dashboard. No bulk tract or "
                "neighborhood table of tested-child shares was found to download."
            ),
        },
        {
            "place": "St. Louis",
            "reason": (
                "St. Louis: the city open-data catalog distributes childhood lead reports as PDFs. "
                "Missouri's EPHT query tool does not publish a bulk ZIP or tract file. A 2010-2015 "
                "tract table circulates inside a teaching package credited to a 2016 Reuters story; "
                "that repackaged file was not used."
            ),
        },
        {
            "place": "Washington, Vermont, and Puerto Rico county files",
            "reason": (
                "The CDC state-surveillance page pattern returns HTTP 404 for the Washington, "
                "Vermont, and Puerto Rico county workbooks, so those jurisdictions are not in the "
                "county correlation. Washington is in the state correlation, which uses the national workbook."
            ),
        },
    ]


def write_log(skips: list[dict]) -> None:
    lines = [
        "# DATA_LOG — lead and gun violence, cities and states",
        "",
        f"Built {TODAY} by `build_dataset.py`. Raw files are in `sources/`. "
        "Joined analysis rows are in `units.csv`.",
        "",
        "## Files",
        "",
        "| File | Bytes | SHA-256 | URL | Note |",
        "|------|------:|---------|-----|------|",
    ]
    for item in MANIFEST:
        lines.append(
            f"| `{item['file']}` | {item['bytes']} | `{item['sha256']}` | {item['url']} | {item['note']} |"
        )
    lines += [
        "",
        "## Measures",
        "",
        "- Lead is a share of tested children, never a share of all children, and never a housing-age proxy.",
        "- City violence rates are incidents (or victims) per 10,000 residents per year. "
        "The resident count is ACS total population except Detroit, which uses the 2015-2019 ACS so the tracts match the 2010 lead file.",
        "- Chicago shootings are restricted to 2021-2025. The rate divides by 5. "
        "Population is ACS 2024 5-year (release acs2024_5yr) tract totals whose representative points fall in the community area, in EPSG:26916. "
        "That is the construction that produces the published correlation.",
        "- State firearm homicide is the CDC NCIPC series fpsi-y8tj, intent FA_Homicide, crude rate. "
        "A state stays in the pool only when 2019, 2020, and 2021 all have an unsuppressed count and a positive rate. "
        "The pooled rate is the sum of deaths over the sum of populations implied by count / rate × 100,000.",
        "- State and county lead use confirmed blood lead of at least 5 mcg/dL among children tested under 72 months, 2019-2021. "
        "A place is dropped if any of those three years is missing or marked SD. The 2022 reference-value change is not mixed in.",
        "- Poverty is ACS B17001 (people below poverty / people with a poverty status) for cities, and the SAIPE all-ages poverty rate for states and counties. "
        "City poverty is summed from the same tracts that carry the population, except where a tract is missing B17001.",
        "- County firearm homicide is included only when `sources/united_states/wonder_county_firearm_homicide.csv` exists. "
        "Scripted requests to wonder.cdc.gov and to www.cdc.gov return Akamai 403. "
        "The national workbook and the county workbooks were retrieved in a browser from the CDC pages named in the URLs.",
        "- `Paper/data/spatial/` GVA files were not read.",
        "",
        "## Not computed",
        "",
    ]
    for skip in skips:
        lines.append(f"- **{skip['place']}.** {skip['reason']}")
    lines.append("")
    (HERE / "DATA_LOG.md").write_text("\n".join(lines))
    print("wrote DATA_LOG.md")


def main() -> None:
    SRC.mkdir(parents=True, exist_ok=True)
    rows: list[dict] = []
    skips = fixed_skips()
    jobs = [
        ("Chicago", chicago),
        ("Philadelphia", philadelphia),
        ("New York City", new_york),
        ("Detroit", detroit),
        ("Milwaukee", milwaukee),
        ("Minneapolis", minneapolis),
        ("United States, states", states),
        ("United States, counties", counties),
    ]
    for name, func in jobs:
        print(f"\n== {name}")
        try:
            got = func()
            print(f"  rows {len(got)}")
            rows.extend(got)
            if name == "United States, counties" and not got:
                skips.append({
                    "place": "United States, counties",
                    "reason": (
                        "County childhood-lead workbooks were parsed where the CDC files were on disk, "
                        "but there is no county firearm-homicide file. CDC WONDER rejects scripted requests "
                        "(HTTP 403). No county correlation was computed."
                    ),
                })
        except Exception as exc:
            print(f"  FAILED {exc}")
            skips.append({"place": name, "reason": f"{name} failed while building: {exc}"})
    frame = pd.DataFrame(rows)
    frame.to_csv(HERE / "units.csv", index=False)
    (HERE / "skips.json").write_text(json.dumps(skips, indent=2) + "\n")
    (SRC / "manifest.json").write_text(json.dumps(MANIFEST, indent=2) + "\n")
    write_log(skips)
    print(f"\nwrote units.csv {len(frame)} rows, places {sorted(frame.place.unique()) if len(frame) else []}")


if __name__ == "__main__":
    main()
