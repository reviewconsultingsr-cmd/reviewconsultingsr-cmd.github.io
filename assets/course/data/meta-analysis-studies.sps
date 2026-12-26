* Meta-analysis studies (illustrative data, made for teaching).
DATA LIST LIST(',') / study (A20) year n_treat mean_treat sd_treat n_ctrl mean_ctrl sd_ctrl (7F8.1) setting (A15) risk_of_bias (A15).
BEGIN DATA.
Andersen 2015,2015,22,48.6,11.4,107,47.2,12.9,Asia,Low
Baker 2016,2016,69,56.7,8.6,48,59.9,8.1,Middle East,Some concerns
Chen 2017,2017,26,52.7,9.8,77,54.2,10.1,Asia,Low
Dubois 2017,2017,91,44.6,8.3,79,50.4,7.6,Europe,Some concerns
El-Sayed 2018,2018,59,41.3,8.6,89,46.1,10.0,Europe,Low
Fischer 2019,2019,72,41.2,10.0,65,47.0,11.0,Europe,Some concerns
Garcia 2019,2019,51,56.3,8.5,27,59.4,8.2,Middle East,Some concerns
Haddad 2020,2020,65,44.3,10.4,32,51.3,10.2,Middle East,High
Ito 2021,2021,37,42.3,9.3,57,46.0,9.3,Middle East,Low
Jensen 2022,2022,66,47.7,10.0,87,50.4,9.7,Middle East,Low
Kowalski 2023,2023,94,44.6,8.8,62,46.3,8.6,Asia,Low
Lopez 2024,2024,54,47.8,8.5,70,49.9,8.5,Middle East,Some concerns
END DATA.
FORMATS year n_treat n_ctrl (F4.0).
DATASET NAME metadata WINDOW=FRONT.
