import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

// Repo rules. AGENTS.md lists each one with the mistake it prevents.
const frameClock = {
  meta: {
    type: "problem",
    messages: {
      mixed:
        "This file animates with requestAnimationFrame, so time it with the frame's timestamp: `let start; ... start ??= now;` inside the callback. {{clock}} runs ahead of that timestamp, so the first frame gets negative progress (this crashed RacePreview on lap 8 → 1).",
    },
  },
  create(context) {
    const clocks = [];
    let animates = false;
    return {
      "CallExpression[callee.object.name=/^(performance|Date)$/][callee.property.name='now']"(
        node,
      ) {
        clocks.push(node);
      },
      "CallExpression[callee.name='requestAnimationFrame']"() {
        animates = true;
      },
      "Program:exit"() {
        if (!animates) return;
        for (const node of clocks)
          context.report({
            node,
            messageId: "mixed",
            data: { clock: context.sourceCode.getText(node) },
          });
      },
    };
  },
};

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ["app/**/*.{ts,tsx}", "lib/**/*.ts"],
    plugins: { portfolio: { rules: { "frame-clock": frameClock } } },
    rules: { "portfolio/frame-clock": "error" },
  },
  {
    files: ["app/**/*.{ts,tsx}", "lib/**/*.ts"],
    ignores: ["lib/theme.ts"],
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          selector:
            "MemberExpression[object.property.name='dataset'][property.name='theme']",
          message:
            "Read the theme with getTheme(), change it with setTheme() and react to it with onThemeChange() from lib/theme.ts, so every consumer updates together.",
        },
        {
          selector:
            "CallExpression[callee.property.name=/^(get|set|remove)Attribute$/][arguments.0.value='data-theme']",
          message:
            "Read the theme with getTheme(), change it with setTheme() and react to it with onThemeChange() from lib/theme.ts, so every consumer updates together.",
        },
        {
          selector: "Property[key.name='themeColor']",
          message:
            "Next re-renders viewport theme-color tags on every navigation and drops the theme toggle's colour. The theme-color metas live in the <head> of app/layout.tsx, and lib/theme.ts keeps them in sync.",
        },
      ],
    },
  },
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts"
  ])
]);

export default eslintConfig;
