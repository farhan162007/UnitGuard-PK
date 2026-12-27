\# Dataset Description



\## 1. Dataset Source



UnitGuard PK uses the Residential Energy and Weather Data – Pakistan (REWD-P) dataset provided by the LUMS Energy Institute.



Source: https://lei.lums.edu.pk/datasets/residential-energy-and-weather-data-pakistan.html



The dataset contains household electricity measurements, weather information and household metadata from different cities in Pakistan.



\## 2. Dataset Structure



| Dataset component | Count |

|---|---:|

| Raw energy CSV files | 69 |

| Duplicate energy files | 10 |

| Unique household energy files | 59 |

| Weather CSV files | 6 |

| Household metadata workbooks | 1 |



Ten duplicate files were identified in the Peshawar dataset through byte-level file comparison.



These duplicate files are excluded programmatically without modifying the original dataset.



\## 3. Household Coverage



The dataset covers Lahore, Karachi, Islamabad, Multan, Peshawar and Skardu.



All 59 unique household files contain exactly one household usage column.



Three naming variations were identified:



\- `Usage (kW)`

\- `Usage..kW.`

\- `Usage\_kW`



These columns will be standardized to `usage\_kw` during preprocessing.



\## 4. Appliance-Level Data



The initial audit identified 99 standalone AC channels across 43 households.



| City | Standalone AC channels |

|---|---:|

| Lahore | 27 |

| Karachi | 23 |

| Peshawar | 21 |

| Multan | 19 |

| Islamabad | 9 |

| Skardu | 0 |

| Total | 99 |



Nine combined AC channels were identified. These channels will be excluded from standalone AC model training because they measure multiple appliances together.



The final number of usable channels will depend on data quality checks.



\## 5. Timestamp Inspection



The first 1,000 records of each household file were inspected.



All 59 household files had a dominant sampling interval of one minute. No invalid timestamps were detected in the inspected samples.



Complete timestamp sequences, missing intervals and duplicate timestamps will be checked during preprocessing.



\## 6. Household Metadata and Weather Data



Household metadata contains household characteristics and appliance counts.



The Air Conditioners column provides the number of installed ACs. One missing value was identified in this column during the initial inspection.



Individual AC tonnage, technology and rated wattage cannot be determined from the inspected AC metadata.



Weather data contains temperature, humidity, precipitation, wind speed, pressure and solar radiation measurements.



Weather units, coverage and timestamp alignment will be verified during preprocessing.



\## 7. Planned Preprocessing



\- Standardize column names and timestamps.

\- Identify missing and invalid measurements.

\- Detect duplicate timestamps and incomplete recording intervals.

\- Convert power measurements into energy consumption after verifying measurement definitions.

\- Aggregate minute-level measurements into daily consumption.

\- Prepare relevant weather and household features.

\- Prepare separate datasets for household and AC model training.



\## 8. Role in UnitGuard PK



The LUMS dataset will support exploratory data analysis and Scikit-learn model training for household electricity consumption and experimental AC consumption prediction.



Model performance will be evaluated before integration into the application.



\## 9. Data Availability and Limitations



The raw LUMS dataset is maintained locally and excluded from the GitHub repository.



Redistribution permission remains unconfirmed.



The initial audit supports further preprocessing and investigation but does not establish complete data quality or final model accuracy.

