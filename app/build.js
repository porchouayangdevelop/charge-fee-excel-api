#!/usr/bin/env node

import { build } from "esbuild";
import fs from "fs/promises";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

async function createBuild() {
  console.log("Building for production...");

  try {
    // Ensure dist directory exists
    const distDir = join(process.cwd(), "dist");
    await fs.mkdir(distDir, { recursive: true });

    // Bundle JS files
    await build({
      entryPoints: ["app/app.js"],
      bundle: true,
      minify: true,
      sourcemap: "external",
      platform: "node",
      target: ["node18"],
      outfile: join(distDir, "app.js"),
      format: "esm",
      banner: {
        js: "// Generated build for serverless deployment",
      },
      metafile: true,
      external: ["@aws-sdk/*", "aws-lambda"],
    });

    // Copy package.json with updated main path
    const packageJson = JSON.parse(await fs.readFile("./package.json", "utf8"));
    packageJson.main = "app.js";

    // Keep only production dependencies
    const prodDeps = packageJson.dependencies || {};
    packageJson.dependencies = prodDeps;
    delete packageJson.devDependencies;
    delete packageJson.scripts;

    await fs.writeFile(
      join(distDir, "package.json"),
      JSON.stringify(packageJson, null, 2)
    );

    console.log("Build completed successfully! Output in ./dist");
  } catch (error) {
    console.error("Build failed:", error);
    process.exit(1);
  }
}

createBuild();
