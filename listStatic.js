const fs = require("fs");
const path = require("path");

const NEXT_STATIC_DIR = path.join(__dirname, ".next", "static");
const SW_TEMPLATE = path.join(__dirname, "public", "sw.base.js");
const SW_OUTPUT = path.join(__dirname, "public", "sw.js");

function walkDir(dir) {
  let results = [];
  for (const file of fs.readdirSync(dir)) {
    const full = path.join(dir, file);
    const stat = fs.statSync(full);
    if (stat.isDirectory()) results = results.concat(walkDir(full));
    else {
      const rel = path.relative(NEXT_STATIC_DIR, full);
      results.push(`/_next/static/${rel.replace(/\\/g, "/")}`);
    }
  }
  return results;
}

const precacheUrlsStr = `
  const PRECACHE_URLS = [
    "/",
    "/login",
    "/create-user",
    //: dash
    "/dash",
    "/dash/activities",
    "/dash/requests",
    "/dash/time-log",
    //: /dash/admin
    "/dash/admin",
    "/dash/admin/notif",
    "/dash/admin/report",
    "/dash/admin/requests",
    "/dash/admin/tasks",
    "/dash/admin/user-data",
    "/dash/admin/users",
  ];
`;

function buildSW() {
  const staticFiles = walkDir(NEXT_STATIC_DIR);
  const template = fs.readFileSync(SW_TEMPLATE, "utf8");

  const injected = template.replace(
    "// --- STATIC_FILES ---",
    `
      const STATIC_FILES = ${JSON.stringify(staticFiles, null, 2)};
      ${precacheUrlsStr}`
  );

  fs.writeFileSync(SW_OUTPUT, injected, "utf8");
  console.log(`✅ Generated sw.js with ${staticFiles.length} static files.`);
}

buildSW();
