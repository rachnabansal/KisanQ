import { expect, type Page } from "@playwright/test";
export async function fakeAuth(page: Page, registered = false, email = false) {
  await page.route("**/rest/v1/rpc/**", (route) => route.fulfill({ json: [] }));
  let role = "farmer";
  const user = {
    id: "00000000-0000-4000-8000-000000000001",
    email_confirmed_at: email ? new Date().toISOString() : undefined,
    phone_confirmed_at: email ? undefined : new Date().toISOString(),
    aud: "authenticated",
    role: "authenticated",
    app_metadata: {},
    user_metadata: {},
    created_at: new Date().toISOString(),
  };
  let profile = registered
    ? { full_name: "Demo Farmer", village: "Demo Village", language: "en" }
    : null;
  let attempts = 0;
  await page.route("**/auth/v1/**", async (route) => {
    const url = new URL(route.request().url());
    if (url.pathname.endsWith("/otp")) return route.fulfill({ json: {} });
    if (url.pathname.endsWith("/logout")) return route.fulfill({ status: 204 });
    if (url.pathname.endsWith("/user")) return route.fulfill({ json: user });
    if (email && url.pathname.endsWith("/signup"))
      return route.fulfill({ json: { ...user, email_confirmed_at: null } });
    if (
      !(email && url.pathname.endsWith("/token")) &&
      !url.pathname.endsWith("/verify")
    )
      return route.abort();
    if (!registered && attempts++ === 0)
      return route.fulfill({
        status: 403,
        json: { code: "otp_expired", message: "Expired" },
      });
    return route.fulfill({
      json: {
        user,
        access_token: "test-session",
        refresh_token: "test-refresh",
        token_type: "bearer",
        expires_in: 3600,
      },
    });
  });
  await page.route("**/rest/v1/profiles**", async (route) => {
    const req = route.request();
    if (req.method() !== "GET") {
      const body = req.postDataJSON();
      expect(body).not.toHaveProperty("role");
      expect(body).not.toHaveProperty("centre_id");
      if (req.method() === "POST") expect(body.id).toBe(user.id);
      profile = body;
    }
    const record = profile
      ? {
          ...profile,
          role,
          full_name: role === "operator" ? "Demo Operator" : profile.full_name,
        }
      : null;
    return route.fulfill({
      json: req.method() === "GET" ? (record ? [record] : []) : record,
    });
  });
  return (next: string) => {
    role = next;
  };
}
export async function start(page: Page) {
  await page.locator("input[type=tel]").fill("9000000000");
  await page.getByRole("button", { name: "Send OTP" }).click();
  await expect(page.getByText("Verify your number")).toBeVisible();
}
export async function verify(page: Page) {
  await page.locator("input[autocomplete=one-time-code]").fill("000000");
  await page.getByRole("button", { name: "Verify code" }).click();
}
