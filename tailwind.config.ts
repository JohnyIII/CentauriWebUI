import type { Config } from "tailwindcss";

// Nova (teptin-design/nova): shadcn barvy mapovane primo na --nx-* tokeny.
// Rezim (auto/papir/noc/ruze) prepina nova-boot.js pres <html data-nx-mode>, proto zadne HSL ani .dark.
// Styl (noviny/sklo/cisty/hravy, <html data-nx-style>) ridi rohy, stiny a plochy pres --nx-radius*/--nx-elev*/--nx-surface
// z nova-styles.css: Noviny = rovne rohy a posunuty stin jako drive, ostatni styly zaoblene.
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
    // rohy podle stylu: sm/md = tlacitka, stitky (--nx-radius), lg+ = karty, panely (--nx-radius-lg);
    // input = pole formularu, seg = polozka uvnitr segmentu (zalozky); rounded-full (kolecka) zustava
    borderRadius: {
      none: "0",
      sm: "var(--nx-radius)",
      DEFAULT: "var(--nx-radius)",
      md: "var(--nx-radius)",
      lg: "var(--nx-radius-lg)",
      xl: "var(--nx-radius-lg)",
      "2xl": "var(--nx-radius-lg)",
      "3xl": "var(--nx-radius-lg)",
      input: "var(--nx-radius-input)",
      seg: "max(0px, calc(var(--nx-radius) - var(--nx-seg-pad)))",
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
        // plochy a linky podle stylu (nova-styles.css)
        surface: { DEFAULT: nx("surface"), border: nx("surface-border") },
        "card-border": nx("card-border"),
        control: nx("control-border"),
        "input-bg": nx("input-bg"),
        "seg-divider": nx("seg-divider"),
      } as unknown as Record<string, string>,
      // stiny podle stylu: Noviny = posunuty inkoust (5px / 3px), ostatni styly mekke
      boxShadow: {
        offset: "var(--nx-elev-hover)",
        "offset-sm": "var(--nx-btn-elev-hover-2)",
        btn: "var(--nx-btn-elev-hover)",
        card: "var(--nx-elev)",
        "card-hover": "var(--nx-elev-hover)",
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
