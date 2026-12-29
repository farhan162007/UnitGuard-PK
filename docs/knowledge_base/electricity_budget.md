

\# Electricity Budget Guide



\## Electricity Units



One electricity unit equals one kilowatt-hour (kWh).



Kilowatt (kW) measures power, while kilowatt-hour

(kWh) measures energy consumption.



UnitGuard PK manages electricity consumption targets

in kWh, not official electricity bills in rupees.



\## Budget Calculations



Average daily consumption =

Consumed units / Completed billing days



Projected final consumption =

Average daily consumption \* Total billing days



Remaining units =

Target units - Consumed units



Remaining days =

Total billing days - Completed billing days



Allowed daily consumption =

max(0, Remaining units) / Remaining days



The daily allowance is zero when the billing cycle ends.

When no billing days have passed, a forecast is unavailable.



\## Budget Signals



Green: Projected consumption is within the target.



Red: Projected consumption exceeds the target.



Pending: Insufficient consumption history is available.



The daily-average baseline determines the budget signal.



\## Example



Target units: 200 kWh

Consumed units: 150 kWh

Completed days: 20

Billing cycle: 30 days



Average daily consumption: 7.5 kWh

Projected final consumption: 225 kWh

Remaining units: 50 kWh

Remaining days: 10

Allowed daily consumption: 5 kWh

Required daily reduction: 2.5 kWh



The assessment produces a Red signal.



\## Plan Maker



The plan maker appears when the assessment is Red

and billing days remain.



If the target has already been exceeded, future

reductions can limit additional consumption but

cannot reverse electricity already consumed.



\## Sources



\- docs/system\_workflow.md

\- src/budget\_assessment.py

\- docs/api\_documentation.md



