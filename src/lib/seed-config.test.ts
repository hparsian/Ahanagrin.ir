import { describe, expect, it } from "vitest";
import { resolveSeedAdminCredentials } from "@/lib/seed-config";

describe("production seed admin credentials", () => {
  it("requires an admin email", () => {
    expect(() =>
      resolveSeedAdminCredentials({
        NODE_ENV: "production",
        ADMIN_PASSWORD: "StrongPassword123",
      }),
    ).toThrow("requires ADMIN_EMAIL");
  });

  it("requires an admin password", () => {
    expect(() =>
      resolveSeedAdminCredentials({
        NODE_ENV: "production",
        ADMIN_EMAIL: "admin@example.test",
      }),
    ).toThrow("requires ADMIN_PASSWORD");
  });

  it("rejects passwords shorter than 12 characters or missing passwordIssues requirements", () => {
    for (const password of ["Short123", "longpasswordonly", "123456789012"]) {
      expect(() =>
        resolveSeedAdminCredentials({
          NODE_ENV: "production",
          ADMIN_EMAIL: "admin@example.test",
          ADMIN_PASSWORD: password,
        }),
      ).toThrow("at least 12 characters");
    }
  });

  it("accepts production credentials meeting the complete policy", () => {
    expect(
      resolveSeedAdminCredentials({
        NODE_ENV: "production",
        ADMIN_EMAIL: " admin@example.test ",
        ADMIN_PASSWORD: "StrongPassword123",
      }),
    ).toEqual({
      email: "admin@example.test",
      password: "StrongPassword123",
    });
  });

  it("preserves development defaults outside production", () => {
    expect(resolveSeedAdminCredentials({ NODE_ENV: "development" })).toEqual({
      email: "admin@ahanagrin.local",
      password: "ChangeMe1404!",
    });
  });
});
