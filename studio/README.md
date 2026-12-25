# Rimaya job editor

Where jobs on rimaya.co.uk/jobs are posted. It's a Sanity Studio, deployed to
Sanity's hosting, separate from the website (which only reads from it).

## Posting a job (for Rimaya)

1. Open the editor link and log in.
2. Click **Jobs**, then the **+** button.
3. Fill in the job. Only the title, location, job type and "About the job" are
   required. For lists, put one point on each line.
4. Click **Publish**. The job appears on the website within a minute or two.

- **Edit a job:** open it, change it, and click **Publish** again.
- **Take a job down:** open it, then choose **Unpublish** from the menu beside
  the Publish button.
- **Closing date:** the job leaves the website by itself after that day.

Applications arrive by email with the CV attached. They are not stored here.
**Don't type candidate details into the editor: everything published in it is public.**

## First-time setup (for the developer)

1. Create a project at [sanity.io/manage](https://www.sanity.io/manage), ideally in
   Rimaya's own account, with a **public** dataset called `production`.
2. Copy `.env.example` to `.env` and fill in the project ID.
3. In this folder: `npm install`, `npx sanity login`, `npm run deploy`, and pick a
   name. The editor is then at `https://<name>.sanity.studio`.
4. Invite whoever posts jobs under **Members** in the project.
5. Set `SANITY_PROJECT_ID` and `SANITY_DATASET` for the website in Vercel, then redeploy it.

Changed `schemaTypes/job.ts`? Run `npm run deploy` again, and update `lib/jobs.ts`.
