

\# Machine Learning Model Guide



\## Billing Cycle Prediction



UnitGuard PK uses an Improved Linear Regression

model to provide an additional billing-cycle forecast.



The model supports 28-day, 30-day and 31-day

billing cycles.



Its input features are:



\- Consumed units.

\- Completed billing days.

\- Total billing days.

\- Remaining billing days.

\- Average daily consumption.

\- Baseline remaining consumption estimate.



The model predicts remaining electricity consumption.

The application adds already consumed units to

calculate the final consumption forecast.



\## Billing Model Evaluation



Chronological test results:



Daily Average Baseline:

MAE = 70.5493

RMSE = 125.6041

R2 = 0.8373



Improved Linear Regression:

MAE = 70.9401

RMSE = 119.2335

R2 = 0.8534



The ML model achieved better RMSE and R2 but

slightly worse MAE on this test dataset.



The daily-average baseline remains the primary

budget assessment method.



\## AC Consumption Prediction



UnitGuard PK uses Linear Regression to predict

next-day AC electricity consumption.



The final AC training and evaluation dataset

contains 28,740 records from 39 households.



The input features are:



\- Month.

\- Day of the week.

\- Previous day's AC consumption.

\- Previous seven-day average AC consumption.

\- Previous day's average temperature.



The model requires historical AC consumption data.



\## AC Model Evaluation



Unseen-household test results:



Previous Day Baseline:

MAE = 1.2279

RMSE = 2.7631

R2 = 0.8014



Linear Regression:

MAE = 1.2022

RMSE = 2.4228

R2 = 0.8473



The ML model performed better on these unseen-household

metrics, although MAE performance was mixed across

the complete evaluation.



The Previous Day baseline remains the default

historical AC forecasting method.



\## Evaluation Metrics



MAE measures the average absolute prediction error.



RMSE gives greater importance to larger errors.



Lower MAE and RMSE values indicate smaller errors.



R2 measures performance relative to predicting

the mean target value. Higher values generally

indicate better performance on the same test data.



MAE and RMSE are measured in kWh.

R2 is unitless and is not an accuracy percentage.



\## Limitations



Machine learning predictions are estimates.



The AC model cannot directly predict consumption

from tonnage or operating hours.



Appliance optimization uses mathematical

rated-power estimates and SciPy.



If a trained model file is unavailable, the API

provides the available baseline prediction.



\## Sources



\- docs/model\_evaluation.md

\- docs/api\_documentation.md

\- src/prediction.py

\- src/appliance\_prediction.py



