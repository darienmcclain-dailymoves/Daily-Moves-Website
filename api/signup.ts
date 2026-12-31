// Saves website signups as customers in the Daily Moves Shopify store, with email consent and a tag per list.
// Vercel runs this at POST /api/signup. Settings (Vercel > Environment Variables):
//   SHOPIFY_SHOP (the part before .myshopify.com), SHOPIFY_CLIENT_ID, SHOPIFY_CLIENT_SECRET
// The Shopify app needs the read_customers and write_customers scopes.
declare const process: { env: Record<string, string | undefined> };

const API_VERSION = "2026-10";
const LISTS = ["movers", "journal", "newsletter", "drops"];
const EMAIL = /^[^\s@"'\\]+@[^\s@"'\\]+\.[^\s@"'\\]+$/;

interface UserError { message: string }
interface Payload { userErrors: UserError[] }

let token = { value: "", expires: 0 };

async function getToken(shop: string, id: string, secret: string) {
  if (token.value && Date.now() < token.expires) return token.value;
  const res = await fetch(`https://${shop}.myshopify.com/admin/oauth/access_token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "client_credentials", client_id: id, client_secret: secret }),
  });
  if (!res.ok) throw new Error(`Shopify token request failed: ${res.status}`);
  const data = await res.json();
  token = { value: data.access_token, expires: Date.now() + (data.expires_in - 60) * 1000 };
  return token.value;
}

const reply = (status: number, body: object) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });

export async function POST(request: Request): Promise<Response> {
  let body: { email?: unknown; list?: unknown; website?: unknown } | null = null;
  try {
    body = await request.json();
  } catch {
    // handled below
  }
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const list = typeof body?.list === "string" ? body.list : "";
  if (email.length > 254 || !EMAIL.test(email) || !LISTS.includes(list)) return reply(400, { saved: false, reason: "invalid" });
  // People never see the "website" field, so only bots fill it in.
  if (body?.website) return reply(200, { saved: true });

  const { SHOPIFY_SHOP: shop, SHOPIFY_CLIENT_ID: id, SHOPIFY_CLIENT_SECRET: secret } = process.env;
  if (!shop || !id || !secret) return reply(503, { saved: false, reason: "not_connected" });

  try {
    const accessToken = await getToken(shop, id, secret);
    const shopify = async <T>(query: string, variables: object): Promise<T> => {
      const res = await fetch(`https://${shop}.myshopify.com/admin/api/${API_VERSION}/graphql.json`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Shopify-Access-Token": accessToken },
        body: JSON.stringify({ query, variables }),
      });
      if (res.status === 401) token = { value: "", expires: 0 };
      if (!res.ok) throw new Error(`Shopify request failed: ${res.status}`);
      const { data, errors } = await res.json();
      if (errors?.length) throw new Error(`Shopify error: ${errors[0].message}`);
      return data;
    };
    const check = (p: Payload | null) => {
      if (!p || p.userErrors.length) throw new Error(`Shopify refused the signup: ${p?.userErrors[0]?.message}`);
    };

    const find = async () =>
      (await shopify<{ customer: { id: string } | null }>(
        `query ($email: String!) { customer: customerByIdentifier(identifier: { emailAddress: $email }) { id } }`,
        { email },
      )).customer;

    const tags = ["website-signup", `signup-${list}`];
    const consent = { marketingState: "SUBSCRIBED", marketingOptInLevel: "SINGLE_OPT_IN", consentUpdatedAt: new Date().toISOString() };

    const update = async (customerId: string) => {
      const data = await shopify<{ tagsAdd: Payload; consent: Payload }>(
        `mutation ($id: ID!, $tags: [String!]!, $input: CustomerEmailMarketingConsentUpdateInput!) {
          tagsAdd(id: $id, tags: $tags) { userErrors { message } }
          consent: customerEmailMarketingConsentUpdate(input: $input) { userErrors { message } }
        }`,
        { id: customerId, tags, input: { customerId, emailMarketingConsent: consent } },
      );
      check(data.tagsAdd);
      check(data.consent);
    };

    const existing = await find();
    if (existing) {
      await update(existing.id);
      return reply(200, { saved: true });
    }

    const { customerCreate } = await shopify<{ customerCreate: Payload }>(
      `mutation ($input: CustomerInput!) { customerCreate(input: $input) { userErrors { message } } }`,
      { input: { email, tags, emailMarketingConsent: consent } },
    );
    if (customerCreate.userErrors.length) {
      // Two signups at the same moment: the other one created the customer first.
      const now = await find();
      if (!now) check(customerCreate);
      else await update(now.id);
    }
    return reply(200, { saved: true });
  } catch (error) {
    // Logs the reason, never the email address.
    console.error(error instanceof Error ? error.message : "Signup failed");
    return reply(502, { saved: false, reason: "failed" });
  }
}
