const fs = require("node:fs");
const path = require("node:path");

const directApiSource = path.join(__dirname, "src", "api", "search.js");
if (fs.existsSync(directApiSource)) {
  console.log("Direct MOVIEX API source detected; archive restore skipped.");
  process.exit(0);
}

throw new Error("MOVIEX API source is missing; refusing to deploy an incomplete archive.");
