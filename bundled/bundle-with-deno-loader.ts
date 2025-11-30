import * as esbuild from "npm:esbuild@0.25.10";
import { denoPlugins } from "jsr:@luca/esbuild-deno-loader@^0.11.1";

await esbuild.build({
  plugins: [...denoPlugins()],
  entryPoints: ["./entry-hybrid.js"],
  outfile: "./bundle-hybrid.js",
  bundle: true,
  format: "esm",
});
esbuild.stop();
