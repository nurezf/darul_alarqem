import mongoose from "mongoose";

const paymentTransactionSchema = new mongoose.Schema({
  provider: { type: String, required: true },
  transactionId: { type: String, required: true },
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: "Student", required: true },
  courseId: { type: mongoose.Schema.Types.ObjectId, ref: "Course", required: true },
  verificationRequestId: { type: String, required: true },
  amount: { type: Number, required: true },
  expectedAmount: { type: Number, required: true },
  currency: { type: String, required: true },
  status: { type: String, enum: ["verified", "amount_mismatch"], required: true },
  verifiedAt: { type: Date, default: Date.now },
}, { timestamps: true });

paymentTransactionSchema.index({ provider: 1, transactionId: 1 }, { unique: true });
paymentTransactionSchema.index({ verificationRequestId: 1 }, { unique: true });

export default mongoose.models.PaymentTransaction ||
  mongoose.model("PaymentTransaction", paymentTransactionSchema);
