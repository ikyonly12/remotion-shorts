// Studio-local Remotion CLI config. Rendering happens ONLY in GitHub Actions
// (see AGENTS.md); this file exists so the bundler resolves the studio entry.
import { Config } from "@remotion/cli/config";

Config.setEntryPoint("engine/index.ts");
Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
