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
  amount?: string;
  uploadedAt?: string;
}

interface StudentInfo {
  name: string;
  category: string;
  suggestedPrice?: number;
  accounts: Account[];
  paymentStatus?: PaymentStatus;
}

// --------------------
// Component
// --------------------
export default function PaymentPage() {
  const [info, setInfo] = useState<StudentInfo | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [amount, setAmount] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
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
      } catch (err) {
        console.error(err);
      }
    };
    fetchInfo();
  }, []);

  // Submit payment receipt
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return alert("Please select a file");
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const fd = new FormData();
      fd.append("paymentDocument", file);
      if (amount) fd.append("amount", amount);
      if (accountNumber) fd.append("accountNumber", accountNumber);

      const res = await axios.post<{ payment: PaymentStatus }>(
        `${API_BASE}/api/student/uploadPayment`,
        fd,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );

      alert("Uploaded successfully");
      setInfo((prev) =>
        prev ? { ...prev, paymentStatus: res.data.payment } : prev
      );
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
                Suggested Price:{" "}
                {info.suggestedPrice ? `USD ${info.suggestedPrice}` : "N/A"}
              </div>
            </div>

            {/* Accounts */}
            <div className="p-6 rounded-3xl shadow-xl border border-gray-200 dark:border-white/20 bg-white/70 dark:bg-white/10 backdrop-blur-xl">
              <h3 className="font-bold text-amber-600 dark:text-amber-400 mb-3">
                Accounts to deposit
              </h3>
              <ul className="space-y-2">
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
              </ul>
            </div>

            {/* Upload Receipt */}
            <div className="p-6 rounded-3xl shadow-xl border border-gray-200 dark:border-white/20 bg-white/70 dark:bg-white/10 backdrop-blur-xl">
              <h3 className="font-bold text-amber-600 dark:text-amber-400 mb-3">
                Upload Payment Receipt
              </h3>
              <form onSubmit={submit} className="space-y-4">
                <div>
                  <input
                    type="file"
                    accept="image/*,application/pdf"
                    onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                    className="block w-full text-sm text-gray-700 dark:text-gray-300 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-amber-600 file:text-white hover:file:bg-amber-700"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Amount (optional)
                  </label>
                  <input
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full rounded-lg border px-3 py-2 bg-white/60 dark:bg-gray-900 focus:ring-2 focus:ring-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Account Number used (optional)
                  </label>
                  <input
                    value={accountNumber}
                    onChange={(e) => setAccountNumber(e.target.value)}
                    className="w-full rounded-lg border px-3 py-2 bg-white/60 dark:bg-gray-900 focus:ring-2 focus:ring-amber-500"
                  />
                </div>
                <div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full px-6 py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-lg transition disabled:opacity-50"
                  >
                    {loading ? "Uploading..." : "Upload Receipt"}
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
                  <div>Amount: {info.paymentStatus.amount}</div>
                )}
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
