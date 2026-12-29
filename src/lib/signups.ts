export type SignupList = "movers" | "journal" | "newsletter" | "drops";

/**
 * The one place every email form on the site goes through.
 * No email tool is connected yet, so nothing is saved and the forms say so.
 * To go live: send { email, list } to the email tool here, throw if it fails,
 * and return true once it is saved.
 */
export async function saveSignup(_email: string, _list: SignupList): Promise<boolean> {
  return false;
}
