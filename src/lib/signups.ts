export type SignupList = "movers" | "journal" | "newsletter" | "drops";

/**
 * Every email form on the site goes through here to api/signup.ts, which saves to Shopify.
 * Returns false while Shopify is not connected yet, and throws if a save fails.
 */
export async function saveSignup(email: string, list: SignupList, website: string): Promise<boolean> {
  const res = await fetch("/api/signup", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, list, website }),
  });
  const data = await res.json();
  if (data.saved === true) return true;
  if (data.reason === "not_connected") return false;
  throw new Error("Signup was not saved");
}
