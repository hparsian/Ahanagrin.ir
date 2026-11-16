import bcrypt from "bcryptjs";

const ROUNDS = 12;

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, ROUNDS);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  try {
    return await bcrypt.compare(password, hash);
  } catch {
    return false;
  }
}

export function passwordIssues(password: string): string[] {
  const issues: string[] = [];
  if (password.length < 10) issues.push("گذرواژه باید حداقل ۱۰ کاراکتر باشد.");
  if (!/[A-Za-z]/.test(password)) issues.push("گذرواژه باید شامل حرف لاتین باشد.");
  if (!/\d/.test(password)) issues.push("گذرواژه باید شامل رقم باشد.");
  return issues;
}
