\# Dual-Strategy Appliance Optimization



\## Overview



UnitGuard PK provides two appliance optimization strategies to help users achieve their electricity consumption targets while respecting household usage requirements.



\- Balanced Reduction

\- Minimum Hours Reduction



Both strategies use mathematical calculations rather than machine learning.



\## Common Calculations



The daily electricity consumption of an appliance is calculated as:



E = (P × Q × H) / 1000



Where:



\- P = appliance power in watts.

\- Q = appliance quantity.

\- H = daily operating hours.

\- E = daily electricity consumption in kWh.



The available flexibility of an appliance is calculated as:



F = H - H\_min



Where H\_min represents the minimum permitted usage hours.



For essential appliances, F is set to zero.



Maximum possible daily savings are calculated by adding the maximum savings of all selected appliances:



S\_max = Σ(P × Q × F / 1000)



The achievable savings are the smaller value between required savings and maximum possible savings.



\## Strategy 1: Balanced Reduction



Balanced Reduction distributes the required savings proportionally across the available flexible hours of selected appliances.



The reduction ratio is calculated as:



r = min(S\_required, S\_max) / S\_max



If maximum possible savings are zero, the ratio is set to zero.



The recommended reduction for each appliance is:



Reduction = F × r



Recommended usage is calculated as:



H\_new = H - Reduction



This approach distributes reductions across appliances without reducing essential appliances or violating minimum usage requirements.



Balanced Reduction is the default strategy in the website interface.



\## Strategy 2: Minimum Hours Reduction



Minimum Hours Reduction uses SciPy linear programming to minimize the total number of appliance usage hours removed.



The objective function is:



Minimize Σ x\_i



Where x\_i represents the reduction in usage hours for appliance i.



The electricity savings constraint is:



Σ(P\_i × Q\_i × x\_i / 1000) ≥ S\_achievable



The reduction bounds are:



0 ≤ x\_i ≤ F\_i



Essential appliances have zero reduction bounds.



This strategy generally prioritizes appliances with higher effective power ratings because they provide greater electricity savings per hour of reduction.



Minimum Hours Reduction remains the default for API requests that do not specify a strategy.



\## Independent Mathematical Verification



The balanced reduction formula was independently checked using Pandas in Jupyter Notebook.



The required daily savings were set to 3 kWh.



| Appliance | Power (W) | Current Hours | Minimum Hours | Maximum Savings (kWh) |

|---|---:|---:|---:|---:|

| AC | 1200 | 5 | 2 | 3.6 |

| Fan | 100 | 10 | 2 | 0.8 |

| TV | 200 | 5 | 1 | 0.8 |



Maximum possible savings = 5.2 kWh.



Reduction ratio = 3 / 5.2 = 0.576923.



\### Results



| Appliance | Balanced Recommended Hours | Minimum Hours Strategy |

|---|---:|---:|

| AC | 3.2692 | 2.5000 |

| Fan | 5.3846 | 10.0000 |

| TV | 2.6923 | 5.0000 |



Both strategies achieve 3 kWh of daily electricity savings before rounding.



The balanced strategy distributes reductions across all three flexible appliances, while the minimum hours strategy concentrates reductions on the AC in this example.



\## Strategy Comparison



| Property | Balanced Reduction | Minimum Hours Reduction |

|---|---|---|

| Method | Proportional calculation | Linear programming |

| Main objective | Distribute available flexibility proportionally | Minimize total reduction hours |

| Essential appliance protection | Yes | Yes |

| Minimum usage protection | Yes | Yes |

| Maximum feasible savings | Same | Same |

| Machine learning required | No | No |



\## Infeasible Targets



If the required electricity savings exceed the maximum possible savings, both strategies recommend maximum feasible reductions and report the remaining shortfall.



Previously consumed electricity cannot be reversed.



\## Limitations



\- Appliance electricity consumption is estimated using constant power ratings.

\- Actual consumption may vary with appliance efficiency and operating conditions.

\- Balanced Reduction does not directly measure household comfort.

\- Equal proportional reductions do not necessarily represent equal inconvenience.

\- Minimum usage hours depend on user-provided preferences.

\- Machine learning forecasts are separate from appliance optimization.



\## Implementation



\- Optimization: `src/plan\_optimizer.py`

\- API integration: `app.py`

\- Strategy selection: `frontend/src/PlanMaker.jsx`

\- Optimization report: `frontend/src/PlanReport.jsx`

\- Automated testing: `tests/test\_dual\_optimization.py`

