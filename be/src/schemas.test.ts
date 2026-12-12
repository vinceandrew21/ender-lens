import { test } from "node:test";
import assert from "node:assert/strict";
import { inquirySchema, slugify } from "./schemas.js";
import { toPublicTour } from "./serialize.js";

test("inquiry: requires name and contact, rejects honeypot, blanks become null", () => {
  assert.equal(inquirySchema.safeParse({ name: "", contact: "09171234567" }).success, false);
  assert.equal(inquirySchema.safeParse({ name: "Ana", contact: "12" }).success, false);
  assert.equal(inquirySchema.safeParse({ name: "Bot", contact: "09171234567", website: "spam.com" }).success, false);
  const ok = inquirySchema.parse({ name: " Ana ", contact: "09171234567", message: "" });
  assert.equal(ok.name, "Ana");
  assert.equal(ok.message, null);
});

test("slugify keeps a readable, url-safe slug", () => {
  assert.equal(slugify("Casa Niña — Unit 5B!"), "casa-nina-unit-5b");
  assert.equal(slugify("!!!"), "project");
});

test("public tour never leaks address or share token; client name only on client link", () => {
  const p = {
    id: "p1", studioId: "s", slug: "x", title: "T", clientName: "Ana", address: "12 Secret St", city: "Rizal",
    propertyType: null, description: null, coverUrl: null, floorplanUrl: null, shareToken: "tok", published: true,
    inPortfolio: true, createdAt: new Date(), updatedAt: new Date(), photos: [], scenes: [],
  };
  const portfolio = toPublicTour(p, { withClient: false });
  const json = JSON.stringify(portfolio);
  assert.ok(!json.includes("Secret") && !json.includes("tok"));
  assert.equal(portfolio.clientName, null);
  assert.equal(toPublicTour(p, { withClient: true }).clientName, "Ana");
});
