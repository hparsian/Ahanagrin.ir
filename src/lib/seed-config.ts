import { passwordIssues } from "@/lib/auth/password";

const DEVELOPMENT_ADMIN_EMAIL = "admin@ahanagrin.local";
const DEVELOPMENT_ADMIN_PASSWORD = "ChangeMe1404!";

export function resolveSeedAdminCredentials(env: NodeJS.ProcessEnv = process.env) {
  const isProduction = env.NODE_ENV === "production";

  if (isProduction) {
    const email = env.ADMIN_EMAIL?.trim();
    const password = env.ADMIN_PASSWORD;

    if (!email) {
      throw new Error("Production seed requires ADMIN_EMAIL");
    }
    if (!password) {
      throw new Error("Production seed requires ADMIN_PASSWORD");
    }
    if (password.length < 12 || passwordIssues(password).length > 0) {
      throw new Error(
        "Production seed requires an ADMIN_PASSWORD of at least 12 characters with a Latin letter and a digit",
      );
    }

    return { email, password };
  }

  return {
    email: env.ADMIN_EMAIL || DEVELOPMENT_ADMIN_EMAIL,
    password: env.ADMIN_PASSWORD || DEVELOPMENT_ADMIN_PASSWORD,
  };
}
