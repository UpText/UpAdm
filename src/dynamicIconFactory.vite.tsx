// dynamicIconFactory.vite.tsx
import React, { lazy, Suspense } from "react";
import type { SvgIconProps } from "@mui/material/SvgIcon";
import HelpOutlineIcon from "@mui/icons-material/HelpOutline";

// Normalize "shoppingcart", "shopping-cart", "ShoppingCartIcon", etc.
const normalize = (raw: string) => {
  const cleaned = raw.trim().replace(/icon$/i, "").replace(/[-_\s]+/g, " ");
  const variant = cleaned.match(/\b(outlined|rounded|twotone|sharp)\b/i)?.[0] ?? "";
  const suffix = variant ? variant[0].toUpperCase() + variant.slice(1).toLowerCase() : "";
  const base =
    cleaned
      .replace(new RegExp(`\\b${variant}\\b`, "i"), "")
      .trim()
      .split(/\s+/)
      .map(w => w[0].toUpperCase() + w.slice(1).toLowerCase())
      .join("") || "HelpOutline";
  return `${base}${suffix}`; // e.g. "ShoppingCart"
};

// Index all ESM icons (Vite will code-split one chunk per icon)
const loaders = import.meta.glob("/node_modules/@mui/icons-material/esm/*.js", { import: "default" });

// Case-insensitive resolve (handles "Shoppingcart" → "ShoppingCart.js")
const resolveIconKey = (rawName: string) => {
  const wanted = `${normalize(rawName)}.js`.toLowerCase();

  // 1) exact filename match, case-insensitive
  let key = Object.keys(loaders).find(k => k.toLowerCase().endsWith(`/${wanted}`));
  if (key) return key;

  // 2) If user omitted variant, try common variants automatically
  const stem = wanted.replace(/\.js$/, ""); // e.g. "shoppingcart"
  const variants = ["", "outlined", "rounded", "twotone", "sharp"];
  key = Object.keys(loaders).find(k => {
    const fn = k.slice(k.lastIndexOf("/") + 1).toLowerCase(); // "ShoppingCart.js" → "shoppingcart.js"
    return variants.some(v => fn === `${stem}${v ? v : ""}.js`);
  });

  return key ?? null;
};

export const dynamicIconFactory = (rawName: string) => {
  const key = resolveIconKey(rawName);
  const load = key ? loaders[key] : undefined;

  const LazyIcon = lazy(async () => {
    if (!load) {
      console.warn(`[dynamicIconFactory] Icon not found for "${rawName}"`);
      return { default: HelpOutlineIcon as React.ComponentType<SvgIconProps> };
    }
    try {
      const comp: any = await load();
      return { default: comp as React.ComponentType<SvgIconProps> };
    } catch (e) {
      console.warn(`[dynamicIconFactory] Failed to load "${key}"`, e);
      return { default: HelpOutlineIcon as React.ComponentType<SvgIconProps> };
    }
  });

  const Icon: React.FC<SvgIconProps> = props => (
    <Suspense fallback={<HelpOutlineIcon {...props} />}>
      <LazyIcon {...props} />
    </Suspense>
  );
  Icon.displayName = `DynamicIcon(${rawName})`;
  return Icon;
};
