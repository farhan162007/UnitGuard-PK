\# Website Energy Insights and ML Lab



\## Data Source



The website uses the static summary file `frontend/src/data/projectInsights.json`.



The values are based on the existing exploratory data analysis and machine learning evaluation performed for UnitGuard PK.



Original project sources:



\- `notebooks/03\_data\_visualization.ipynb`

\- `notebooks/04\_model\_training.ipynb`

\- `notebooks/06\_appliance\_model\_training.ipynb`

\- `docs/model\_evaluation.md`



\## Energy Insights



The Energy Insights section displays dataset statistics, monthly consumption trends, city comparisons, seasonal consumption and correlations with household and weather factors.



Consumption values represent average daily electricity consumption in kWh. The results describe the analyzed household sample and should not be presented as national electricity consumption statistics.



Correlation indicates association and does not establish causation.



\## ML Lab



The ML Lab compares the selected machine learning models with their respective baselines using MAE, RMSE and R².



Results are provided for chronological and unseen-household test datasets.



Lower MAE and RMSE values indicate smaller prediction errors. Higher R² values generally indicate better model fit. R² should not be presented as a prediction accuracy percentage.



\### Billing Prediction



Improved Linear Regression provides an additional billing-cycle forecast. The daily-average baseline remains the primary budget assessment method because the ML model does not consistently improve MAE.



\### AC Prediction



Linear Regression provides an additional next-day AC consumption forecast. The previous-day baseline remains the default historical forecast.



The AC model requires historical consumption and previous-day temperature. It cannot predict electricity consumption directly from AC tonnage and operating hours.



Appliance usage planning continues to use wattage-based estimation and SciPy optimization.



\## Frontend Integration



Import the JSON file directly into React and use the existing Recharts library for visualizations.



MAE and RMSE are measured in kWh, while R² and correlation coefficients are unitless. Use separate visualizations or scales for metrics with different units.



Live prediction forms should continue using the existing `/predict/billing` and `/predict/ac` API endpoints.



No additional model training, raw dataset access or backend endpoint is required for displaying these summaries.


## Interactive research update

The client also reads `frontend/src/data/research.json` for written notebook findings and model validation tables. The original aggregates remain in `projectInsights.json`. The [analysis inventory](platform_enhancement_report.md) maps the explorer and notebook analyses, limitations and optional local-only extraction process. No source household records are needed by the production app.
