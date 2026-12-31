\# Appliance Consumption and Optimization Guide



\## Appliance Consumption



Estimated daily consumption in kWh =

Power in watts \* Usage hours \* Quantity / 1000



Example:



A 1000-watt appliance operating for three hours

consumes an estimated 3 kWh.



Reducing its usage by one hour saves an estimated

1 kWh.



This calculation assumes constant power consumption.

Actual electricity consumption may vary.



\## Appliance Reference Data



UnitGuard PK contains 130 appliance reference entries

across 16 appliance categories.



K-Electric is the primary reference source.



User-provided wattage takes priority over reference

wattage when available.



Reference wattages are estimates and may differ

from actual appliance power consumption.



\## Essential Appliances



Essential appliances are protected from usage reductions.



Flexible appliances can be reduced according to the

user's electricity target and minimum usage hours.



Users decide which appliances are essential.



\## Usage Optimization



UnitGuard PK uses SciPy linear programming to

minimize total appliance usage reduction hours while

achieving the required electricity savings, if possible.



The optimizer respects:



\- Essential appliance protection.

\- Minimum usage hours.

\- Current appliance usage.

\- Appliance power ratings and quantities.

\- Protected unaccounted household consumption.



\## Infeasible Targets



If the required savings cannot be achieved within

the user's constraints, the optimizer recommends

the maximum feasible savings and reports the shortfall.



It does not guarantee that every target can be achieved.



\## Electricity Saving Guidance



Reducing unnecessary operating hours can reduce

electricity consumption.



Switching off unused flexible appliances can save energy.



Higher-wattage appliances generally consume more

energy when operated for the same duration.



Essential appliance requirements should be respected.



Inverter appliances may consume varying amounts of

power during operation, so rated-power calculations

are approximate.



\## Sources



\- docs/appliance\_reference\_sources.md

\- docs/system\_workflow.md

\- src/appliance\_manager.py

\- src/plan\_optimizer.py

\- https://ke.com.pk/energy-conservation/energy-consumption-calculator/



\## Dual-Strategy Appliance Optimization



UnitGuard PK offers two appliance optimization strategies.



\### Balanced Reduction



Balanced Reduction distributes electricity-saving recommendations proportionally across the available flexible usage hours of selected appliances.



It is the recommended and default strategy on the website. It avoids concentrating all required reductions on a single high-power appliance when other flexible appliances are available.



\### Minimum Hours Reduction



Minimum Hours Reduction uses SciPy linear programming to minimize the total number of appliance usage hours removed while achieving the required electricity savings.



It generally prioritizes appliances with higher effective power ratings because they save more electricity per hour of reduced usage.



\### Common Rules



Both strategies protect essential appliances, respect minimum usage hours, consider appliance quantities and custom wattages, and aim to achieve the required daily electricity savings.



If the target is not achievable, both strategies recommend maximum feasible savings and report the remaining shortfall.



Neither strategy requires machine learning. The trained electricity prediction models provide separate consumption forecasts.



Balanced Reduction does not guarantee equal household comfort, and actual electricity savings may differ from estimated savings.

