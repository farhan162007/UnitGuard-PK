\# Billing Cycle Model Evaluation



\## Dataset Splitting



\- Original records: 45,950

\- Training records: 19,346

\- Validation records: 7,020

\- Chronological test records: 4,717

\- Unseen-household test records: 9,156

\- Excluded overlapping records: 5,711



\## Selected Model



Improved Linear Regression with six input features,

including the baseline consumption estimate.



The model was selected using validation MAE.



\## Independent Test Results



| Dataset | Method | MAE | RMSE | R² |

|---|---|---:|---:|---:|

| Chronological | Baseline | 70.5493 | 125.6041 | 0.8373 |

| Chronological | Improved LR | 70.9401 | 119.2335 | 0.8534 |

| Unseen Household | Baseline | 47.8193 | 88.2770 | 0.8589 |

| Unseen Household | Improved LR | 48.8104 | 86.3218 | 0.8651 |



\## Limitations



\- Electricity consumption may change during a billing cycle.

\- The model supports 28, 30 and 31-day billing cycles.

\- The model does not consistently outperform the baseline

&#x20; in terms of MAE.

\- Predictions are estimates rather than guaranteed outcomes.



\## Application Integration



The baseline remains the primary budget assessment method.

The trained ML model provides an additional forecast.



\## AC Electricity Consumption Prediction



\### Dataset



\- Original daily records: 36,199

\- Complete AC records: 31,241

\- Valid records after household quality checks: 31,234

\- Final ML records: 28,740

\- Households: 39



\### Dataset Splitting



| Dataset | Records |

|---|---:|

| Training | 12,703 |

| Validation | 5,543 |

| Chronological test | 5,300 |

| Unseen household test | 5,194 |



\### Input Features



\- Month

\- Day of the week

\- Previous day's AC consumption

\- Previous seven-day average consumption

\- Previous day's average temperature



Target variable: Daily AC electricity consumption (kWh).



\### Validation Results



| Method | MAE | RMSE | R2 |

|---|---:|---:|---:|

| Previous Day | 1.8787 | 3.6070 | 0.7354 |

| Linear Regression | 2.0123 | 3.5192 | 0.7482 |

| Improved Linear Regression | 2.0338 | 3.5680 | 0.7411 |

| Gradient Boosting | 2.2448 | 3.7743 | 0.7103 |

| Previous Week | 2.2616 | 4.1286 | 0.6534 |

| Random Forest | 2.3644 | 3.8479 | 0.6989 |



\### Final Test Results



| Dataset | Method | MAE | RMSE | R2 |

|---|---|---:|---:|---:|

| Chronological | Previous Day | 1.1663 | 2.3107 | 0.7330 |

| Chronological | Previous Week | 1.2948 | 2.3900 | 0.7144 |

| Chronological | Linear Regression | 1.2213 | 2.1327 | 0.7726 |

| Unseen households | Previous Day | 1.2279 | 2.7631 | 0.8014 |

| Unseen households | Previous Week | 1.2957 | 2.5960 | 0.8247 |

| Unseen households | Linear Regression | 1.2022 | 2.4228 | 0.8473 |



\### Model Selection



Linear Regression was selected as the best machine learning model. It achieved better RMSE and R2 than the Previous Day baseline across all evaluation datasets, although its MAE performance was mixed.



The Previous Day baseline remains the default historical forecast, while Linear Regression provides an additional prediction.



\### Limitations



The model requires historical AC consumption and previous-day temperature. The dataset does not reliably identify individual AC tonnage or operating hours.



Therefore, the model cannot directly estimate electricity savings from reducing operating hours. Wattage-based estimation and SciPy optimization remain responsible for appliance usage planning.



Daily energy values are estimated from minute-level power readings. The results represent the available dataset and may not generalize to every Pakistani household.

