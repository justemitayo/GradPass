import { beforeEach, describe, expect, it } from "vitest";

import {
  authApi,
  DEMO_VERIFICATION_CODE,
  ordersApi,
  requestsApi,
  resetMockApiState,
  toolsApi,
} from "@/lib/api-client";

describe("api-client", () => {
  beforeEach(() => {
    resetMockApiState();
  });

  it("filters tools by license and search query", async () => {
    const openTools = await toolsApi.list({ license: "open" });
    expect(openTools.length).toBeGreaterThan(0);
    expect(openTools.every((t) => t.license === "open")).toBe(true);

    const cad = await toolsApi.list({ q: "autocad" });
    expect(cad.map((t) => t.id)).toContain("autocad");
  });

  it("registers a user and verifies email with OTP code", async () => {
    const reg = await authApi.register({
      name: "Ada Obi",
      email: "ada.obi@stu.futa.edu",
      department: "Civil Engineering",
      level: "300 Level",
      password: "password123",
    });
    expect(reg.user.emailVerified).toBe(false);

    await expect(authApi.verifyEmail({ email: reg.user.email, code: "000000" })).rejects.toThrow();

    const verified = await authApi.verifyEmail({
      email: reg.user.email,
      code: DEMO_VERIFICATION_CODE,
    });
    expect(verified.verified).toBe(true);
    expect(verified.user.emailVerified).toBe(true);
  });

  it("creates tool requests and toggles votes", async () => {
    const created = await requestsApi.create({
      tool: "Rhino 8",
      course: "CVE 301",
      reason: "Parametric geometry coursework",
    });
    expect(created.votes).toBe(1);

    const unvoted = await requestsApi.toggleVote(created.id);
    expect(unvoted.voted).toBe(false);
    expect(unvoted.request.votes).toBe(0);
  });

  it("creates reservation orders and returns them in history", async () => {
    const before = await ordersApi.list();
    const created = await ordersApi.create({
      course: "CVE 301",
      note: "Lab session",
      items: [
        {
          toolId: "autocad",
          toolName: "AutoCAD",
          variantLabel: "Cloud browser session",
          mode: "cloud",
          hours: 2,
          seats: 2,
        },
      ],
    });
    const after = await ordersApi.list();
    expect(after.length).toBe(before.length + 1);
    expect(after[0]?.reference).toBe(created.reference);
    expect(created.totalHours).toBe(2);
    expect(created.totalSeats).toBe(2);
  });
});
