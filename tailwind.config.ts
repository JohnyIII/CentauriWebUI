import type { Config } from "tailwindcss";

// Nova (teptin-design/nova): shadcn barvy mapovane primo na --nx-* tokeny.
// Rezim (auto/papir/noc/ruze) prepina nova-boot.js pres <html data-nx-mode>, proto zadne HSL ani .dark.
// Tailwind 3 neumi opacity modifikator (bg-primary/50) nad var(); barva je proto funkce,
// ktera pro modifikator sklada color-mix. Opacity core pluginy jsou vypnute, aby plne barvy zustaly var().
type ColorFn = (args: { opacityValue?: string }) => string;

const tok = (value: string): ColorFn => ({ opacityValue }) =>
  opacityValue === undefined || opacityValue === "1"
    ? value
    : `color-mix(in srgb, ${value} calc(${opacityValue} * 100%), transparent)`;

const nx = (name: string) => tok(`var(--nx-${name})`);

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  corePlugins: {
    backgroundOpacity: false,
    textOpacity: false,
    borderOpacity: false,
    divideOpacity: false,
    placeholderOpacity: false,
    ringOpacity: false,
  },
  theme: {
    // rovne rohy jako portal; rounded-full (kolecka) zustava
    borderRadius: {
      none: "0",
      sm: "0",
      DEFAULT: "0",
      md: "0",
      lg: "0",
      xl: "0",
      "2xl": "0",
      "3xl": "0",
      full: "9999px",
    },
    fontFamily: {
      serif: ["var(--nx-serif)"],
      sans: ["var(--nx-sans)"],
      mono: ["var(--nx-mono)"],
    },
    extend: {
      colors: {
        background: nx("bg"),
        foreground: nx("ink"),
        card: { DEFAULT: nx("paper"), foreground: nx("ink") },
        popover: { DEFAULT: nx("paper"), foreground: nx("ink") },
        primary: { DEFAULT: nx("ink"), foreground: nx("bg") },
        secondary: { DEFAULT: nx("hover"), foreground: nx("ink") },
        muted: { DEFAULT: nx("hover"), foreground: nx("ink-2") },
        accent: { DEFAULT: nx("accent"), foreground: nx("accent-ink"), ink: nx("accent-ink") },
        destructive: { DEFAULT: nx("bad"), foreground: nx("accent-ink") },
        border: nx("rule-soft"),
        input: nx("rule"),
        ring: nx("accent"),
        chart: {
          "1": nx("chart-1"),
          "2": nx("chart-2"),
          "3": nx("chart-3"),
          "4": nx("ink-2"),
          "5": nx("ink-3"),
        },
        sidebar: {
          DEFAULT: nx("bg"),
          foreground: nx("ink"),
          primary: nx("ink"),
          "primary-foreground": nx("bg"),
          accent: nx("hover"),
          "accent-foreground": nx("ink"),
          border: nx("rule-soft"),
          ring: nx("accent"),
        },
        // semanticke tridy jako v Tailwind 4 presetu nova-tailwind.css
        bg: nx("bg"),
        paper: nx("paper"),
        ink: { DEFAULT: nx("ink"), 2: nx("ink-2"), 3: nx("ink-3") },
        rule: { DEFAULT: nx("rule"), soft: nx("rule-soft") },
        hover: nx("hover"),
        ok: nx("ok"),
        warn: nx("warn"),
        bad: nx("bad"),
        tone: tok("var(--tone, var(--nx-accent))"),
      } as unknown as Record<string, string>,
      boxShadow: {
        offset: "var(--nx-shadow)",
        "offset-sm": "var(--nx-shadow-sm)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};
export default config;
