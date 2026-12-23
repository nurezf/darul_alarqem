import test from "node:test";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import {
  isVerifyEtWebhookAuthentic,
  verifyAmountMatchesCourseFee,
} from "../services/verify-et.service.js";

test("Verify.et signature validates the raw timestamp and body and rejects stale payloads", () => {
  const secret = "whsec_test_secret";
  const timestamp = String(Date.now());
  const rawBody = Buffer.from('{"event":"verification.completed"}');
  const signature = "sha256=" + createHmac("sha256", secret)
    .update(timestamp + ".").update(rawBody).digest("hex");
  assert.equal(isVerifyEtWebhookAuthentic(rawBody, timestamp, signature, secret), true);
  assert.equal(isVerifyEtWebhookAuthentic(Buffer.from("tampered"), timestamp, signature, secret), false);
  assert.equal(isVerifyEtWebhookAuthentic(rawBody, String(Date.now() - 600000), signature, secret), false);
});

test("course fee comparison requires exact ETB amounts", () => {
  assert.equal(verifyAmountMatchesCourseFee({ amount: "125.00", currency: "ETB" }, 125), true);
  assert.equal(verifyAmountMatchesCourseFee({ amount: 124.99, currency: "ETB" }, 125), false);
  assert.equal(verifyAmountMatchesCourseFee({ amount: 125, currency: "USD" }, 125), false);
  assert.equal(verifyAmountMatchesCourseFee({ amount: "invalid", currency: "ETB" }, 125), false);
});
