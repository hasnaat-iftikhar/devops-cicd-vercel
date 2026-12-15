// CI check: fails the pipeline if index.html is missing or broken.
const fs = require("fs");

if (!fs.existsSync("index.html")) {
  console.error("❌ index.html not found");
  process.exit(1);
}

const html = fs.readFileSync("index.html", "utf8");

if (!html.includes("<title>") || !html.includes("</html>")) {
  console.error("❌ index.html is missing <title> or </html>");
  process.exit(1);
}

console.log("✅ All checks passed");
