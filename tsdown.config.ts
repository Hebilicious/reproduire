import { defineConfig } from "tsdown";

export default defineConfig({
  entry: {
    index: "src/index.ts",
  },
  outDir: "action",
  format: ["esm"],
  platform: "node",
  target: "node24",
  clean: false,
  dts: false,
  fixedExtension: true,
  deps: {
    alwaysBundle: [/.*/u],
    onlyBundle: false,
  },
});
