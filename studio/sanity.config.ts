import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { job } from "./schemaTypes/job";

const projectId = process.env.SANITY_STUDIO_PROJECT_ID;
if (!projectId) {
  throw new Error("SANITY_STUDIO_PROJECT_ID is not set — copy studio/.env.example to studio/.env");
}

export default defineConfig({
  name: "default",
  title: "Rimaya Jobs",
  projectId,
  dataset: process.env.SANITY_STUDIO_DATASET || "production",
  plugins: [
    // One list, "Jobs", and nothing else to get lost in.
    structureTool({
      structure: (S) =>
        S.list()
          .title("Rimaya")
          .items([
            S.documentTypeListItem("job").title("Jobs"),
          ]),
    }),
  ],
  schema: { types: [job] },
});
