* Review Consulting free statistics course. Lesson 2 exercises (solutions run in SPSS).
DATASET ACTIVATE wellbeing.
* Exercise 1: GPA by regular exercise (independent t-test).
T-TEST GROUPS=exercise(0 1) /VARIABLES=gpa /ES DISPLAY(TRUE) /CRITERIA=CI(.95).
* Exercise 2: social media hours, Programme A vs B, read Levene and choose the row.
T-TEST GROUPS=programme(1 2) /VARIABLES=social_media_hours /ES DISPLAY(TRUE) /CRITERIA=CI(.95).
* Exercise 3: anxiety (GAD-7), Programme A vs Programme C, Mann-Whitney U with medians.
USE ALL.
COMPUTE ac = (programme NE 2).
FILTER BY ac.
EXAMINE VARIABLES=anxiety BY programme /STATISTICS DESCRIPTIVES /PLOT NONE /NOTOTAL.
NPAR TESTS /M-W=anxiety BY programme(1 3).
FILTER OFF.
USE ALL.
