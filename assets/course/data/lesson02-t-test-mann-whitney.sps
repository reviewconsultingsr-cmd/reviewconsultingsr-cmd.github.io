* Review Consulting free statistics course. Lesson: Independent t-test and Mann-Whitney U.
* Data: Student Wellbeing Study (illustrative data, made for teaching). https://reviewconsulting.eu/statistics-course/ .
DATASET ACTIVATE wellbeing.
* Keep only Programme A and Programme B for this lesson.
USE ALL.
COMPUTE ab = (programme LE 2).
FILTER BY ab.
* Step 1: look at the data and check normality in each group.
EXAMINE VARIABLES=stress_pre social_media_hours BY programme
  /PLOT BOXPLOT NPPLOT
  /STATISTICS DESCRIPTIVES
  /NOTOTAL.
* Step 2: independent samples t-test with effect size (Cohen's d).
T-TEST GROUPS=programme(1 2)
  /VARIABLES=stress_pre
  /ES DISPLAY(TRUE)
  /CRITERIA=CI(.95).
* Step 3: Mann-Whitney U test for a skewed outcome.
NPAR TESTS /M-W=social_media_hours BY programme(1 2)
  /STATISTICS=QUARTILES.
FILTER OFF.
USE ALL.
