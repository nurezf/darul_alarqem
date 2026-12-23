"use client";
export const dynamic = "force-dynamic";

import { useEffect, useState } from "react";
import axios from "axios";
import API_BASE from "@/lib/api";

// --------------------
// Type Definitions
// --------------------
interface Account {
  bank: string;
  name: string;
  accountNumber: string;
}

interface PaymentStatus {
  status: string;
  document?: string;
  amount?: number;
  currency?: string;
  transactionId?: string;
  verificationRequestId?: string;
  adminNote?: string;
  uploadedAt?: string;
}

interface CourseOption {
  _id: string;
  title: string;
  price: number;
  category: string;
}

interface StudentInfo {
  name: string;
  category: string;
  suggestedPrice?: number;
  courses: CourseOption[];
  accounts: Account[];
  paymentStatus?: PaymentStatus;
}

// --------------------
// Component
// --------------------
export default function PaymentPage() {
  const [info, setInfo] = useState<StudentInfo | null>(null);
  const [courseId, setCourseId] = useState("");
  const [bank, setBank] = useState("cbe");
  const [reference, setReference] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [loading, setLoading] = useState(false);

  // Fetch student payment info
  useEffect(() => {
    const fetchInfo = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await axios.get<StudentInfo>(
          `${API_BASE}/api/student/payment-info`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        setInfo(res.data);
        setCourseId((current) => current || res.data.courses[0]?._id || "");
      } catch (err) {
        console.error(err);
      }
    };
    fetchInfo();
  }, []);

  useEffect(() => {
    const requestId = info?.paymentStatus?.verificationRequestId;
    if (info?.paymentStatus?.status !== "pending" || !requestId) return;
    const interval = window.setInterval(async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await axios.get<StudentInfo>(
          `${API_BASE}/api/student/payment-info`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setInfo(res.data);
      } catch (error) {
        console.error("Could not refresh payment status", error);
      }
    }, 4000);
    return () => window.clearInterval(interval);
  }, [info?.paymentStatus?.status, info?.paymentStatus?.verificationRequestId]);

  // Submit payment receipt
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseId || !reference.trim()) return alert("Choose a course and enter the transaction reference");
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const res = await axios.post<{
        status: string;
        transactionId?: string;
        requestId?: string;
        amount?: number;
        currency?: string;
        message?: string;
      }>(
        `${API_BASE}/api/student/verifyPayment`,
        { courseId, bank, reference: reference.trim(), accountNumber, phoneNumber },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      const paymentStatus: PaymentStatus = {
        status: res.data.status,
        transactionId: res.data.transactionId,
        verificationRequestId: res.data.requestId,
        amount: res.data.amount,
        currency: res.data.currency || "ETB",
        uploadedAt: new Date().toISOString(),
        adminNote: res.data.message,
      };
      setInfo((prev) => prev ? { ...prev, paymentStatus } : prev);
      if (res.data.status === "verified") alert("Payment verified. Your student account is approved.");
      else if (res.data.status === "pending") alert("Verification is pending. This page will refresh when Verify.et finishes.");
      else alert(res.data.message || "Payment was not approved. Check the amount and transaction details.");
    } catch (err: any) {
      console.error(err);
      alert(err?.response?.data?.message || "Upload failed");
    } finally {
      setLoading(false);
    }
  };

  // --------------------
  // Render
  // --------------------
  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 py-10 px-6 flex justify-center">
      <div className="w-full max-w-3xl space-y-6">
        <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 dark:text-white text-center">
          Payment
        </h1>

        {info ? (
          <div className="space-y-6">
            {/* Student Info */}
            <div className="p-6 rounded-3xl shadow-xl border border-gray-200 dark:border-white/20 bg-white/70 dark:bg-white/10 backdrop-blur-xl">
              <div className="font-semibold text-gray-900 dark:text-white">
                Student: {info.name}
              </div>
              <div className="text-gray-700 dark:text-gray-300">
                Category: {info.category}
              </div>
              <div className="text-gray-700 dark:text-gray-300">
                Course fee: ETB {info.courses.find((course) => course._id === courseId)?.price ?? info.suggestedPrice ?? "N/A"}
              </div>
            </div>

            {/* Accounts */}
            <div className="p-6 rounded-3xl shadow-xl border border-gray-200 dark:border-white/20 bg-white/70 dark:bg-white/10 backdrop-blur-xl">
              <h3 className="font-bold text-amber-600 dark:text-amber-400 mb-3">
                Accounts to deposit
              </h3>
              {info.accounts.length === 0 ? (
                <p className="text-sm text-muted-foreground">The academy has not configured receiving account details here. Contact the academy for the correct account before paying.</p>
              ) : <ul className="space-y-2">
                {info.accounts.map((a) => (
                  <li
                    key={a.accountNumber}
                    className="p-3 rounded-lg hover:bg-amber-50 dark:hover:bg-amber-500/10 transition"
                  >
                    <div className="font-medium text-gray-900 dark:text-white">
                      {a.bank} - {a.name}
                    </div>
                    <div className="text-sm text-gray-700 dark:text-gray-300">
                      Account: {a.accountNumber}
                    </div>
                  </li>
                ))}
              </ul>}
            </div>

            {/* Upload Receipt */}
            <div className="p-6 rounded-3xl shadow-xl border border-gray-200 dark:border-white/20 bg-white/70 dark:bg-white/10 backdrop-blur-xl">
              <h3 className="font-bold text-amber-600 dark:text-amber-400 mb-3">Verify a payment</h3>
              <form onSubmit={submit} className="space-y-4">
                <div>
                  <label className="mb-1 block text-sm font-medium">Course</label>
                  <select value={courseId} onChange={(e) => setCourseId(e.target.value)} required
                    className="w-full rounded-lg border bg-background px-3 py-2">
                    {info.courses.map((course) => <option key={course._id} value={course._id}>
                      {course.title} · ETB {course.price}
                    </option>)}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">Bank or wallet</label>
                  <select value={bank} onChange={(e) => setBank(e.target.value)}
                    className="w-full rounded-lg border bg-background px-3 py-2">
                    <option value="cbe">Commercial Bank of Ethiopia</option>
                    <option value="telebirr">Telebirr</option>
                    <option value="mpesa">M-Pesa</option>
                    <option value="boa">Bank of Abyssinia</option>
                    <option value="dashen">Dashen Bank</option>
                    <option value="awash">Awash Bank</option>
                    <option value="cbebirr">CBE Birr</option>
                    <option value="siinqee">Siinqee</option>
                    <option value="kaafiebirr">Kaafi Ebirr</option>
                    <option value="coopayebirr">Coopay Ebirr</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">Transaction or receipt reference</label>
                  <input
                    value={reference} onChange={(e) => setReference(e.target.value)}
                    required minLength={4} maxLength={180}
                    className="w-full rounded-lg border bg-background px-3 py-2"
                  />
                </div>
                {(bank === "boa" || bank === "cbe") && <div>
                  <label className="mb-1 block text-sm font-medium">
                    {bank === "boa" ? "Sender account number" : "CBE receiver account number (only for older FT references)"}
                  </label>
                  <input value={accountNumber} onChange={(e) => setAccountNumber(e.target.value)}
                    required={bank === "boa"} className="w-full rounded-lg border bg-background px-3 py-2" />
                </div>}
                {bank === "cbebirr" && <div>
                  <label className="mb-1 block text-sm font-medium">Phone number used for payment</label>
                  <input value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)}
                    required className="w-full rounded-lg border bg-background px-3 py-2" />
                </div>}
                <div>
                  <button
                    type="submit"
                    disabled={loading || info.courses.length === 0}
                    className="w-full px-6 py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-lg transition disabled:opacity-50"
                  >
                    {loading ? "Checking with Verify.et…" : "Verify payment"}
                  </button>
                </div>
              </form>
            </div>

            {/* Payment Status */}
            {info.paymentStatus && (
              <div className="p-6 rounded-3xl shadow-xl border border-gray-200 dark:border-white/20 bg-white/70 dark:bg-white/10 backdrop-blur-xl">
                <h3 className="font-bold text-amber-600 dark:text-amber-400 mb-3">
                  Payment Status
                </h3>
                <div className="text-gray-800 dark:text-gray-200">
                  Status: {info.paymentStatus.status}
                </div>
                {info.paymentStatus.document && (
                  <div>
                    Document:{" "}
                    <a
                      href={info.paymentStatus.document}
                      target="_blank"
                      className="text-blue-600 hover:text-blue-800"
                    >
                      View
                    </a>
                  </div>
                )}
                {info.paymentStatus.amount && (
                  <div>Verified amount: {info.paymentStatus.currency || "ETB"} {info.paymentStatus.amount}</div>
                )}
                {info.paymentStatus.transactionId && <div>Transaction ID: {info.paymentStatus.transactionId}</div>}
                {info.paymentStatus.adminNote && <p className="text-sm text-amber-700">{info.paymentStatus.adminNote}</p>}
                {info.paymentStatus.uploadedAt && (
                  <div>
                    Uploaded:{" "}
                    {new Date(info.paymentStatus.uploadedAt).toLocaleString()}
                  </div>
                )}
              </div>
            )}
          </div>
        ) : (
          <div className="text-center text-gray-600 dark:text-gray-400">
            Loading...
          </div>
        )}
      </div>

      {/* Background glow */}
      <div className="absolute inset-0 -z-10 blur-[120px] opacity-20 bg-gradient-to-r from-amber-500 to-yellow-400 pointer-events-none" />
    </div>
  );
}
