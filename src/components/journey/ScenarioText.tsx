"use client";

import { fmt } from "@/content";
import { businessCopy } from "@/content/business";
import { useScenario } from "@/lib/stores";

type Template = "demoTitle" | "demoIntro" | "contactIntro";

/**
 * A line of copy that adapts to the visitor's business type. Server HTML renders the generic
 * fallback; once the answer is known (store or sessionStorage) it swaps to the personalized text.
 */
export function ScenarioText({
  field,
  template,
  fallback,
}: {
  field?: "painsIntro";
  template?: Template;
  fallback: string;
}) {
  const { business, scenario } = useScenario();
  if (!business) return <>{fallback}</>;
  if (field) return <>{business === "otro" ? fallback : scenario[field]}</>;
  if (template) {
    const item = businessCopy.items[business];
    return <>{fmt(businessCopy[template], { noun: item.noun, article: item.article })}</>;
  }
  return <>{fallback}</>;
}
