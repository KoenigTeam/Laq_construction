import tokensData from "@/design-tokens/tokens.json";

export type DesignTokens = typeof tokensData;

export function getTokens(): DesignTokens {
  return tokensData;
}
