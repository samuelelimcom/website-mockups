# Suggested changes to the scheduled prompt (for Samuel to paste)

The routine's prompt is stored in the scheduled task, not in this repository, so these can only
be applied by editing the routine. Each is a short addition; nothing else needs to change.

## 1. "the The" in approved emails

Add this line to the APPROVED EMAILS section, after the line that begins
"- <Business> is the name in A.":

```
  - When <Business> starts with "The" (for example "The Pool Bear"), drop the word "the" or
    "a" that comes right before <Business> in the subject and body, so it reads "the first
    screen of The Pool Bear website", "I opened The Pool Bear homepage" and "I looked for The
    Clean Queen website", not "the The" or "a The". Change nothing else.
```

Emails already sent with "the The" or "a The": rows 909, 1176, 1186, 1255 and 1256.

## 2. Keep the no-website queue from emptying (pick one)

a. Fill before sending:
```
- Only send a NO-WEBSITE cold email in a run that also added at least one new NO-WEBSITE row,
  or when the NO-WEBSITE queue has 5 or more rows.
```
b. Spend prospecting time on the empty queue first:
```
- When a queue has fewer than 5 rows, spend all prospecting time in the run on that queue,
  and include UK, AU and CA searches (they are under their share of the mix).
```

## 3. Log in one place

The `Log` tab now exists (created 2026-12-24): every earlier run line was moved there, one row
per run, newest first, and Prospects!R1:T1 and X1:AP1 were cleared. Replace "write one dated
line in Q1" in the prompt with:

```
- Write the run's log line on the sheet tab `Log`: insert one row under the header (row 2),
  with the run's start time (`YYYY-MM-DD HH:MM`, UTC) in A and the line in B. Never write log
  lines into cells on the Prospects tab, and never rewrite earlier Log rows.
```
