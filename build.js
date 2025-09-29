// build.js
const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");
const csv = require("csv-parser");

const websites = [];

// --- utility: replace [[ Quick | Fast | Speedy ]] with first choice ---
function processHeroText(text) {
  return text.replace(/\[\[([^\]]+)\]\]/, (m, g) => {
    return g.split("|").map(x => x.trim())[0];
  });
}

// --- Step 1: Read websites.csv ---
function readCSV() {
  return new Promise((resolve, reject) => {
    fs.createReadStream("websites.csv")
      .pipe(csv())
      .on("data", (row) => websites.push(row))
      .on("end", () => resolve())
      .on("error", (err) => reject(err));
  });
}

// --- Step 2: Generate Vite React App structure ---
function createReactApp(domain, title, description, phone, address) {
  const appDir = path.join(__dirname, "build", domain);

  if (!fs.existsSync(appDir)) {
    fs.mkdirSync(appDir, { recursive: true });
  }

  // package.json
  const pkg = {
    name: domain.replace(/\W+/g, "-"),
    private: true,
    version: "0.0.1",
    type: "module",
    scripts: {
      dev: "vite",
      build: "vite build",
      preview: "vite preview"
    },
    dependencies: {
      react: "^18.2.0",
      "react-dom": "^18.2.0"
    },
    devDependencies: {
      "@vitejs/plugin-react": "^4.2.1",
      vite: "^5.2.0"
    }
  };
  fs.writeFileSync(
    path.join(appDir, "package.json"),
    JSON.stringify(pkg, null, 2)
  );

  // vite.config.js
  const viteConfig = `
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: { port: 5173 }
});
  `;
  fs.writeFileSync(path.join(appDir, "vite.config.js"), viteConfig);

  // index.html
  const indexHtml = `
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${title}</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
  `;
  fs.writeFileSync(path.join(appDir, "index.html"), indexHtml);

  // src folder
  const srcDir = path.join(appDir, "src");
  if (!fs.existsSync(srcDir)) fs.mkdirSync(srcDir);

  // Hero.jsx
  const heroText = processHeroText("[[ Quick | Fast | Speedy ]] delivery service in dhaka.");
  const heroComp = `
import React from "react";
export default function Hero() {
  return <h1>${heroText}</h1>;
}
  `;
  fs.writeFileSync(path.join(srcDir, "Hero.jsx"), heroComp);

  // Contact.jsx
  const contactComp = `
import React from "react";
export default function Contact() {
  return (
    <>
      <p>Phone: ${phone}</p>
      <p>Address: ${address}</p>
    </>
  );
}
  `;
  fs.writeFileSync(path.join(srcDir, "Contact.jsx"), contactComp);

  // App.jsx
  const appComp = `
import React from "react";
import Hero from "./Hero";
import Contact from "./Contact";

export default function App() {
  return (
    <div style={{ fontFamily: "sans-serif", textAlign: "center", marginTop: "50px" }}>
      <Hero />
      <Contact />
    </div>
  );
}
  `;
  fs.writeFileSync(path.join(srcDir, "App.jsx"), appComp);

  // main.jsx
  const mainComp = `
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
  `;
  fs.writeFileSync(path.join(srcDir, "main.jsx"), mainComp);

  console.log(`✅ React app created for: ${domain}`);
}

// --- Step 3: Main ---
(async function main() {
  await readCSV();

  for (const site of websites) {
    createReactApp(site.domain, site.title, site.description, site.phone, site.address);
  }

  console.log("\n🎉 All React apps generated inside /build");
  console.log("👉 Next steps:");
  console.log("   cd build/<domain>");
  console.log("   npm install");
  console.log("   npm run dev\n");
})();
