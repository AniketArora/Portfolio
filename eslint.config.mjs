import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import css from "@eslint/css";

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

// Material Design's 8px grid: spacing and component sizes are multiples of
// 8px, with 4px half-steps for small elements (icons, chips, dense controls).
// Type, borders, radii, shadows, motion, breakpoints and hairlines of 3px or
// less are not on the grid. The fix rounds to the nearest 4px, and a value
// halfway between two steps goes to the 8px one (6 → 8, 10 → 8, 22 → 24).
const gridProperties =
  /^(margin|padding|scroll-margin|scroll-padding|inset)(-.+)?$|^(row-|column-)?gap$|^(top|right|bottom|left|flex-basis)$|^(min-|max-)?(width|height|block-size|inline-size)$/;
const onGrid = (px) => {
  const down = Math.floor(px / 4) * 4;
  const up = down + 4;
  if (px - down !== up - px) return px - down < up - px ? down : up;
  return down % 8 === 0 ? down : up;
};
const spacingGrid = {
  meta: {
    type: "suggestion",
    fixable: "code",
    messages: {
      offGrid:
        "{{value}} is off the 8px grid (4px half-steps are allowed for small elements). Use {{fixed}}.",
    },
  },
  create(context) {
    function check(node) {
      if (node.type === "Dimension" && node.unit.toLowerCase() === "px") {
        const px = Math.abs(Number(node.value));
        if (px <= 3 || px % 4 === 0) return;
        const sign = Number(node.value) < 0 ? "-" : "";
        const fixed = sign + onGrid(px) + "px";
        context.report({
          node,
          messageId: "offGrid",
          data: { value: node.value + "px", fixed },
          fix: (fixer) =>
            fixer.replaceTextRange(
              [node.loc.start.offset, node.loc.end.offset],
              fixed,
            ),
        });
      }
      for (const child of node.children ?? []) check(child);
    }
    return {
      Declaration(node) {
        if (gridProperties.test(node.property) && node.value) check(node.value);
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
  {
    files: ["css/**/*.css"],
    ignores: ["css/normalize.css"],
    plugins: { css, portfolio: { rules: { "spacing-grid": spacingGrid } } },
    language: "css/css",
    languageOptions: { tolerant: true },
    rules: { "portfolio/spacing-grid": "error" },
  },
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts"
  ])
]);

export default eslintConfig;
