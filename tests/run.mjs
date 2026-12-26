import { build } from "esbuild";
import { spawnSync } from "node:child_process";
const bundle = await build({
  entryPoints: ["tests/park.ts"],
  write: false,
  bundle: true,
  platform: "node",
  format: "esm",
});
const result = spawnSync(process.execPath, ["--input-type=module"], {
  input: bundle.outputFiles[0].contents,
  stdio: ["pipe", "inherit", "inherit"],
});
process.exitCode = result.status ?? 1;
