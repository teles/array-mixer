import { defineConfig } from "vitest/config";

export default defineConfig({
    build: {
        lib: {
            entry: "src/array-mixer.ts",
            name: "ArrayMixer",
            fileName: (format) => (
                format === "cjs" ? "array-mixer.cjs" : `array-mixer.${format}.js`
            ),
            formats: ["es", "cjs", "umd"],
        },
        sourcemap: true,
        outDir: "release",
        emptyOutDir: true,
    },
    test: {
        include: ["src/**/*.test.ts", "playground/**/*.test.js", "scripts/**/*.test.mjs"],
        coverage: {
            provider: "v8",
            include: ["src/array-mixer.ts", "playground/logic.js"],
            reporter: ["text", "lcov", "html"],
            thresholds: {
                statements: 100,
                branches: 100,
                functions: 100,
                lines: 100,
            },
        },
    },
});
