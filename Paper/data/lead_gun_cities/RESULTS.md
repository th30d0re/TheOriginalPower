# RESULTS — childhood lead and gun violence

Each violence rate for a city is incidents or victims per 10,000 residents per year.
The state rate is CDC firearm homicides per 100,000 per year. Lead is the share of
tested children above the threshold named in the years column. Partial r is the
Pearson correlation of lead and the violence rate after a linear adjustment for
the poverty rate. Full file hashes are in `DATA_LOG.md`. The run log is
`analysis_output.txt`.

| Place | Unit | n | Years | r lead (Pearson) | r lead (Spearman) | r poverty (Pearson) | r poverty (Spearman) | partial r, lead given poverty | Sources |
|---|---|---|---|---|---|---|---|---|---|
| Chicago | community area | 77 | lead 1999-2003; shootings 2021-2025; poverty ACS 2020-2024 | +0.88 | +0.87 | +0.78 | +0.87 | +0.77 | [lead](https://data.cityofchicago.org/resource/v2z5-jyrq.csv?$limit=100000) [violence](https://data.cityofchicago.org/d/gumc-mgzr) |
| Philadelphia | census tract | 236 | lead 2013-2015; shootings 2019-2025; poverty ACS 2020-2024 | +0.55 | +0.62 | +0.55 | +0.64 | +0.44 | [lead](https://opendataphilly.org/datasets/philadelphia-child-blood-lead-levels/) [violence](https://opendataphilly.org/datasets/shooting-victims/) |
| New York City | 2010 neighborhood tabulation area | 188 | lead 2011-2015; shootings 2019-2025; poverty ACS 2020-2024 | +0.09 | +0.31 | +0.72 | +0.66 | -0.20 | [lead](https://raw.githubusercontent.com/nychealth/EHDP-data/production/indicators/data/2216.json) [violence](https://data.cityofnewyork.us/d/833y-fsy8) |
| Detroit | 2010 census tract | 262 | lead 2017 (>=4.5 mcg/dL, under 6); nonfatal shootings 2014-2016; poverty ACS 2020-2024 | +0.12 | +0.31 | +0.11 | +0.19 | +0.12 | [lead](https://detroitdata.org/dataset/leadbloodlevels-2017-bytract-20181129) [violence](https://data.detroitmi.gov/datasets/detroitmi::dpd-non-fatal-shooting-offenses-victims-confirmed) |
| Milwaukee | census tract | 209 | lead 2018-2021; firearm homicide and aggravated assault 2018-2021; poverty ACS 2020-2024 | +0.73 | +0.75 | +0.44 | +0.63 | +0.67 | [lead](https://www.arcgis.com/home/item.html?id=0d81d3d471734d769aa09a091fc6dfd9) [violence](https://data.milwaukee.gov/dataset/5a537f5c-10d7-40a2-9b93-3527a4c89fbd/resource/395db729-a30a-4e53-ab66-faeb5e1899c8/download/wibrarchive.csv) |
| Minneapolis | census tract | 54 | lead 2020-2024 (>=5 mcg/dL); shots-fired calls 2020-2024; poverty ACS 2020-2024 | +0.43 | +0.66 | +0.20 | +0.50 | +0.43 | [lead](https://mndata.web.health.state.mn.us/lead/data_download.html) [violence](https://services.arcgis.com/afSMGVsC7QlRK1kZ/arcgis/rest/services/Shots_Fired_2020/FeatureServer) |
| United States, states | state | 27 | lead 2019-2021 (>=5 mcg/dL); firearm homicide 2019-2021; poverty SAIPE 2019-2021 mean | -0.23 | -0.15 | +0.66 | +0.63 | -0.11 | [lead](https://www.cdc.gov/lead-prevention/php/data/national-surveillance-data.html) [violence](https://data.cdc.gov/resource/fpsi-y8tj) |
| United States, counties | county | 284 | lead 2019-2020 (>=5 mcg/dL); firearm homicide 2019-2020; poverty SAIPE 2019-2020 mean | +0.23 | +0.12 | +0.52 | +0.58 | +0.13 | [lead](https://www.cdc.gov/lead-prevention/php/data/state-surveillance-data.html) [violence](https://wonder.cdc.gov/) |

## Not included

- **Baltimore.** Baltimore: the BNIA / Open Baltimore CSA layer (ebll10–ebll19, 55 areas) has 454 zeros out of 550 year-cells and only 17 areas with any positive value. That is not a usable citywide series of tested-child shares. Maryland's machine-readable lead tables found in this pass are county totals, not neighborhoods.
- **Cleveland.** Cleveland: Cuyahoga County Board of Health publishes census-tract elevated-lead maps as PDFs, and Healthy Northeast Ohio publishes a dashboard. No bulk tract or neighborhood table of tested-child shares was found to download.
- **St. Louis.** St. Louis: the city open-data catalog distributes childhood lead reports as PDFs. Missouri's EPHT query tool does not publish a bulk ZIP or tract file. A 2010-2015 tract table circulates inside a teaching package credited to a 2016 Reuters story; that repackaged file was not used.
- **Washington, Vermont, and Puerto Rico county files.** The CDC state-surveillance page pattern returns HTTP 404 for the Washington, Vermont, and Puerto Rico county workbooks, so those jurisdictions are not in the county correlation. Washington is in the state correlation, which uses the national workbook.

## Caveats

The lead number is the share of children who were tested and had a high result, not the share of all children. Clinics test higher-risk children more often, so the share moves with who gets a test.
Some of these comparisons use a few dozen neighborhoods, and a handful of places with very high values can pull a Pearson correlation.
A correlation is not a cause. Lead, poverty, and gun violence sit in the same neighborhoods for many reasons at once.
The blood tests and the shootings are usually not from the same years. In Chicago the tests are from 1999–2003 and the shootings are from 2021–2025.
CDC says these surveillance percentages should not be ranked across states, because states do not test children under the same rules. County lead files hide counts below 6, and the homicide file hides counties with fewer than 10 deaths, so small places fall out.
