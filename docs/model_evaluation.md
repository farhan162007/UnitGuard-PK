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

