HOW TO MANAGE JOBS ON RIMAYA.CO.UK/JOBS

Each .md file in this folder is one job. The website reads them when it deploys.

ADD A JOB
1. Copy an existing .md file and rename it, e.g. senior-accountant-leeds.md
   Use lowercase words joined with dashes. The name becomes the web address:
   rimaya.co.uk/jobs/senior-accountant-leeds
2. Edit the details between the two --- lines:

---
title: Senior Accountant - Leeds
location: Leeds, United Kingdom
type: Full-Time
arrangement: Hybrid
salary: 45,000-50,000 GBP / Year
posted: 2026-12-25
---

   arrangement (On-Site, Hybrid or Remote) and salary are optional.
   posted is year-month-day; the newest job shows first.

3. Write the description underneath:

## Heading
### Smaller heading
- Bullet point
**bold words**

   Leave an empty line between paragraphs, headings and lists.

4. Commit and push. The job is live once the deploy finishes.

REMOVE A JOB: delete its file, commit and push.

If title, location, type or posted is missing, the build stops and names the file.
