import { createHmac, timingSafeEqual } from "node:crypto";
import Student from "../models/student.model.js";
import Course from "../models/course.model.js";
import PaymentTransaction from "../models/payment-transaction.model.js";
import { normalizeCategory } from "../utils/lessons.js";

export class PaymentVerificationError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

const supportedBanks = new Set([
  "cbe", "telebirr", "mpesa", "boa", "dashen", "awash", "cbebirr",
  "siinqee", "kaafiebirr", "coopayebirr",
]);

function settlementAccountFor(bank) {
  const configured = process.env.VERIFY_ET_SETTLEMENT_ACCOUNTS_JSON;
  if (!configured) return "";
  try {
    const accounts = JSON.parse(configured);
    const value = accounts && typeof accounts === "object" ? accounts[bank] : "";
    return typeof value === "string" ? value.trim() : "";
  } catch {
    throw new PaymentVerificationError(503, "VERIFY_ET_SETTLEMENT_ACCOUNTS_JSON must be a JSON object");
  }
}

export function isVerifyEtWebhookAuthentic(rawBody, timestamp, signature, secret, now = Date.now()) {
  if (!rawBody || !timestamp || !signature || !secret) return false;
  const numericTimestamp = Number(timestamp);
  const timestampMs = Number.isFinite(numericTimestamp)
    ? numericTimestamp < 1e12 ? numericTimestamp * 1000 : numericTimestamp
    : Date.parse(timestamp);
  if (!Number.isFinite(timestampMs) || Math.abs(now - timestampMs) > 5 * 60 * 1000) return false;

  const expected = createHmac("sha256", secret).update(timestamp + ".").update(rawBody).digest();
  const supplied = [...signature.matchAll(/sha256=([a-f\d]{64})/gi)].map((match) => Buffer.from(match[1], "hex"));
  return supplied.some((candidate) => candidate.length === expected.length && timingSafeEqual(candidate, expected));
}

function amountInMinorUnits(value) {
  const amount = Number(value);
  return Number.isFinite(amount) && amount >= 0 ? Math.round(amount * 100) : null;
}

export function verifyAmountMatchesCourseFee(verifiedData, expectedAmount) {
  return String(verifiedData?.currency || "").toUpperCase() === "ETB" &&
    amountInMinorUnits(verifiedData?.amount) !== null &&
    amountInMinorUnits(verifiedData.amount) === amountInMinorUnits(expectedAmount);
}

function transactionIdFrom(data, submittedReference) {
  const value = data.transactionId || data.transactionNumber ||
    data.referenceNumber || data.receiptNumber || submittedReference;
  return typeof value === "string" ? value.trim() : String(value || "").trim();
}

function verifyPayload({ bank, reference, accountNumber, phoneNumber }) {
  const payload = { bank, reference };
  if (bank === "telebirr" || bank === "mpesa") payload.transactionNumber = reference;
  if ((bank === "boa" || bank === "cbe") && accountNumber) payload.accountNumber = accountNumber;
  if (bank === "cbebirr" && phoneNumber) payload.phoneNumber = phoneNumber;
  const settlementAccount = settlementAccountFor(bank);
  if (settlementAccount) payload.settlementAccount = settlementAccount;
  return payload;
}

async function rejectCurrentPayment(studentId, note) {
  await Student.updateOne({ _id: studentId }, {
    $set: { "payment.status": "rejected", "payment.adminNote": note },
  });
}

async function finishPayment({ studentId, requestId, provider, submittedReference, verifiedData }) {
  const student = await Student.findById(studentId);
  if (!student) throw new PaymentVerificationError(404, "Student not found");
  const payment = student.payment || {};
  if (requestId && payment.verificationRequestId && payment.verificationRequestId !== requestId) {
    throw new PaymentVerificationError(409, "This verification no longer matches the student's current payment");
  }

  const transactionId = transactionIdFrom(verifiedData, submittedReference);
  const amount = Number(verifiedData.amount);
  const currency = String(verifiedData.currency || "").toUpperCase();
  const expectedAmount = Number(payment.expectedAmount);
  if (!transactionId || !Number.isFinite(amount) || amount < 0) {
    throw new PaymentVerificationError(422, "Verify.et did not return a usable transaction ID and amount");
  }
  const amountMatches = verifyAmountMatchesCourseFee(verifiedData, expectedAmount);
  const receiverMatches = !settlementAccountFor(provider) ||
    verifiedData.settlementAccountMatch?.matched === true;

  const existing = await PaymentTransaction.findOne({ provider, transactionId });
  if (existing) {
    if (String(existing.studentId) === String(studentId) && existing.status === "verified") {
      await Student.updateOne({ _id: studentId }, { $set: { status: "approved", "payment.status": "verified" } });
      return { status: "verified", transactionId, amount, currency, duplicate: false };
    }
    await rejectCurrentPayment(studentId, "This transaction has already been used.");
    return { status: "rejected", transactionId, amount, currency, duplicate: true, message: "This transaction has already been used." };
  }

  const status = amountMatches && receiverMatches ? "verified" : "amount_mismatch";
  try {
    await PaymentTransaction.create({
      provider, transactionId, studentId, courseId: payment.courseId,
      verificationRequestId: requestId || payment.verificationRequestId || ("sync-" + studentId + "-" + transactionId),
      amount, expectedAmount, currency, status,
    });
  } catch (error) {
    if (error?.code !== 11000) throw error;
    const duplicate = await PaymentTransaction.findOne({ provider, transactionId });
    if (duplicate && String(duplicate.studentId) === String(studentId) && duplicate.status === "verified") {
      await Student.updateOne({ _id: studentId }, { $set: { status: "approved", "payment.status": "verified" } });
      return { status: "verified", transactionId, amount, currency, duplicate: false };
    }
    await rejectCurrentPayment(studentId, "This transaction has already been used.");
    return { status: "rejected", transactionId, amount, currency, duplicate: true, message: "This transaction has already been used." };
  }

  const verifiedAt = new Date();
  const note = !amountMatches
    ? "Verified amount " + amount + " " + currency + " does not match the ETB course fee " + expectedAmount + "."
    : !receiverMatches ? "The payment receiver did not match the configured settlement account." : undefined;
  const fields = {
    "payment.transactionId": transactionId,
    "payment.amount": amount,
    "payment.currency": currency,
    "payment.verifiedAt": verifiedAt,
    "payment.provider": provider,
    "payment.adminNote": note,
    "payment.status": status === "verified" ? "verified" : "rejected",
  };
  if (status === "verified") fields.status = "approved";
  await Student.updateOne({ _id: studentId }, { $set: fields });
  return {
    status: status === "verified" ? "verified" : "rejected",
    transactionId,
    amount,
    currency,
    duplicate: false,
    ...(note ? { message: note } : {}),
  };
}

export async function submitVerifyEtPayment(studentId, input) {
  const bank = String(input.bank || "").trim().toLowerCase();
  const reference = String(input.reference || "").trim();
  const courseId = String(input.courseId || "").trim();
  if (!supportedBanks.has(bank)) throw new PaymentVerificationError(400, "Choose a supported bank or wallet");
  settlementAccountFor(bank);
  if (reference.length < 4 || reference.length > 180) throw new PaymentVerificationError(400, "Enter a valid transaction reference");
  if (!/^[a-f\d]{24}$/i.test(courseId)) throw new PaymentVerificationError(400, "Choose a valid course");
  if (bank === "boa" && !String(input.accountNumber || "").trim()) {
    throw new PaymentVerificationError(400, "Bank of Abyssinia requires the sender account number");
  }
  if (bank === "cbebirr" && !String(input.phoneNumber || "").trim()) {
    throw new PaymentVerificationError(400, "CBE Birr requires the payer phone number");
  }
  if (!process.env.VERIFY_ET_API_KEY) throw new PaymentVerificationError(503, "Payment verification is not configured");

  const student = await Student.findById(studentId);
  if (!student) throw new PaymentVerificationError(404, "Student not found");
  if (student.status === "approved") throw new PaymentVerificationError(409, "This student is already approved");
  const pendingSubmissionIsStale = String(student.payment?.verificationRequestId || "").startsWith("submitting:") &&
    student.payment?.uploadedAt &&
    Date.now() - new Date(student.payment.uploadedAt).getTime() > 120000;
  if (student.payment?.status === "pending" && student.payment?.verificationRequestId && !pendingSubmissionIsStale) {
    throw new PaymentVerificationError(409, "A payment verification is already in progress");
  }
  const course = await Course.findById(courseId);
  if (!course) throw new PaymentVerificationError(404, "Course not found");
  if (normalizeCategory(course.category) !== normalizeCategory(student.type)) {
    throw new PaymentVerificationError(400, "The selected course does not match the student's program");
  }
  const expectedAmount = Number(course.price);
  if (!Number.isFinite(expectedAmount) || expectedAmount <= 0) {
    throw new PaymentVerificationError(400, "The selected course must have a positive ETB fee");
  }

  const idempotencyKey = createHmac("sha256", process.env.JWT_SECRET || "payment")
    .update(String(studentId) + ":" + bank + ":" + reference).digest("hex");
  const submissionLockId = "submitting:" + idempotencyKey;
  const lockedStudent = await Student.findOneAndUpdate(
    {
      _id: studentId,
      status: { $ne: "approved" },
      $or: [
        { "payment.status": { $ne: "pending" } },
        { "payment.verificationRequestId": { $exists: false } },
        { "payment.verificationRequestId": null },
        { "payment.verificationRequestId": /^submitting:/, "payment.uploadedAt": { $lt: new Date(Date.now() - 120000) } },
      ],
    },
    { $set: {
      "payment.status": "pending",
      "payment.provider": bank,
      "payment.reference": reference,
      "payment.verificationRequestId": submissionLockId,
      "payment.courseId": course._id,
      "payment.expectedAmount": expectedAmount,
      "payment.currency": "ETB",
      "payment.category": student.type,
      "payment.uploadedAt": new Date(),
      "payment.adminNote": null,
    } },
    { new: true }
  );
  if (!lockedStudent) {
    throw new PaymentVerificationError(409, "A payment verification is already in progress");
  }

  const apiBase = (process.env.VERIFY_ET_BASE_URL || "https://verify.et").replace(/\/$/, "");
  const waitMs = bank === "telebirr" ? 8000 : 5000;
  let response;
  let body;
  try {
    response = await fetch(apiBase + "/api/verify?waitMs=" + waitMs, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": process.env.VERIFY_ET_API_KEY,
        "idempotency-key": idempotencyKey,
      },
      body: JSON.stringify(verifyPayload({
        bank,
        reference,
        accountNumber: String(input.accountNumber || "").trim(),
        phoneNumber: String(input.phoneNumber || "").trim(),
      })),
      signal: AbortSignal.timeout(45000),
    });
    body = await response.json();
  } catch {
    await Student.updateOne({ _id: studentId, "payment.verificationRequestId": submissionLockId }, {
      $set: { "payment.status": "rejected", "payment.adminNote": "Could not reach Verify.et. Please retry shortly." },
    });
    throw new PaymentVerificationError(502, "Could not reach Verify.et. Please retry shortly.");
  }
  if (!response.ok) {
    const message = body?.message || body?.error?.message || "Verify.et could not verify this transaction";
    await Student.updateOne({ _id: studentId, "payment.verificationRequestId": submissionLockId }, {
      $set: { "payment.status": "rejected", "payment.adminNote": message },
    });
    throw new PaymentVerificationError(response.status >= 500 ? 502 : response.status, message);
  }

  const requestId = body.requestId || body.verification?.requestId;
  if (response.status === 202 || body.verification?.processingStatus === "queued") {
    if (!requestId) {
      await Student.updateOne({ _id: studentId, "payment.verificationRequestId": submissionLockId }, {
        $set: { "payment.status": "rejected", "payment.adminNote": "Verify.et queued the check without a request ID." },
      });
      throw new PaymentVerificationError(502, "Verify.et queued the check without a request ID");
    }
    student.payment = {
      ...student.payment?.toObject?.(), status: "pending", provider: bank,
      reference, verificationRequestId: requestId, courseId: course._id,
      expectedAmount, currency: "ETB", category: student.type,
      uploadedAt: new Date(), adminNote: undefined,
    };
    await student.save();
    return { status: "pending", requestId, expectedAmount, currency: "ETB" };
  }

  const data = Array.isArray(body.data) ? body.data : body.data ? [body.data] : [];
  const verified = data.find((item) => item?.verified === true && item?.status === "success");
  if (!verified) {
    student.payment = {
      ...student.payment?.toObject?.(), status: "rejected", provider: bank,
      reference, verificationRequestId: requestId, courseId: course._id,
      expectedAmount, currency: "ETB", category: student.type,
      uploadedAt: new Date(), adminNote: "Verify.et did not confirm this transaction.",
    };
    await student.save();
    return { status: "rejected", requestId, message: "Verify.et did not confirm this transaction." };
  }

  student.payment = {
    ...student.payment?.toObject?.(), status: "pending", provider: bank,
    reference, verificationRequestId: requestId, courseId: course._id,
    expectedAmount, currency: "ETB", category: student.type, uploadedAt: new Date(),
  };
  await student.save();
  const result = await finishPayment({ studentId, requestId, provider: bank, submittedReference: reference, verifiedData: verified });
  return { ...result, requestId, expectedAmount };
}

export async function handleVerifyEtEvent(event) {
  if (event.event !== "verification.completed") return { ignored: true };
  const requestId = String(event.requestId || "");
  const data = event.data;
  if (!requestId || !data) throw new PaymentVerificationError(400, "Webhook event is missing verification details");
  const student = await Student.findOne({ "payment.verificationRequestId": requestId });
  if (!student) throw new PaymentVerificationError(503, "Payment verification is not available yet");
  const provider = String(data.bank || student.payment.provider || "").toLowerCase();
  if (data.verified !== true || data.status !== "success") {
    await Student.updateOne({ _id: student._id, "payment.verificationRequestId": requestId }, {
      $set: { "payment.status": "rejected", "payment.adminNote": data.error?.message || "Verify.et did not confirm this transaction." },
    });
    return { status: "rejected" };
  }
  return finishPayment({
    studentId: student._id,
    requestId,
    provider,
    submittedReference: student.payment.reference,
    verifiedData: data,
  });
}
