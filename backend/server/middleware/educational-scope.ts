import { createError, defineEventHandler, getRequestURL } from "h3";

/**
 * Aegis is a defensive learning lab, not a real phishing campaign service.
 *
 * Block every legacy campaign, recipient, pixel and credential-form route
 * before route handlers can read or write records. Keep these paths disabled
 * until the product has been redesigned around synthetic, non-identifying
 * training interactions and has passed a separate privacy/security review.
 */
const DISABLED_PREFIXES = ["/phish", "/api/phish"];

export default defineEventHandler((event) => {
  const pathname = getRequestURL(event).pathname;

  if (
    DISABLED_PREFIXES.some(
      (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
    )
  ) {
    throw createError({
      statusCode: 403,
      statusMessage: "This feature is disabled. Aegis is an educational lab for synthetic scenarios only.",
    });
  }
});
