import mongoose from "mongoose";
import {
  handleVerifyEtEvent,
  isVerifyEtWebhookAuthentic,
  PaymentVerificationError,
  submitVerifyEtPayment,
} from "../services/verify-et.service.js";

export async function verifyPayment(req, res) {
  try {
    const result = await submitVerifyEtPayment(req.user.id, req.body || {});
    return res.status(result.status === "pending" ? 202 : 200).json(result);
  } catch (error) {
    if (error instanceof PaymentVerificationError) {
      return res.status(error.status).json({ message: error.message });
    }
    console.error("Verify.et submission failed:", error.message);
    return res.status(500).json({ message: "Could not submit payment verification" });
  }
}

export async function verifyEtWebhook(req, res) {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ message: "Database temporarily unavailable" });
  }
  const rawBody = Buffer.isBuffer(req.body) ? req.body : Buffer.alloc(0);
  const timestamp = req.get("x-webhook-timestamp");
  const signature = req.get("x-webhook-signature");
  if (!isVerifyEtWebhookAuthentic(rawBody, timestamp, signature, process.env.VERIFY_ET_WEBHOOK_SECRET)) {
    return res.status(401).json({ message: "Invalid webhook signature" });
  }
  if (req.get("x-webhook-test") === "true") return res.sendStatus(204);

  let event;
  try {
    event = JSON.parse(rawBody.toString("utf8"));
  } catch {
    return res.status(400).json({ message: "Invalid webhook JSON" });
  }
  try {
    await handleVerifyEtEvent(event);
    return res.sendStatus(204);
  } catch (error) {
    if (error instanceof PaymentVerificationError && error.status === 503) {
      return res.status(503).json({ message: error.message });
    }
    console.error("Verify.et webhook processing failed:", error.message);
    return res.status(500).json({ message: "Webhook processing failed" });
  }
}
