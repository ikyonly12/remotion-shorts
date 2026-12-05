import { config } from "@remotion/eslint-config-flat";

// studios/* are self-contained packages with their own eslint config.
export default [{ ignores: ["studios/**"] }, ...config];
