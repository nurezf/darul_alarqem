"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import API_BASE from "../../../lib/api";
import { useRouter } from "next/navigation";

/* --------------------------------------------
   👉 TYPE DEFINITIONS
---------------------------------------------- */

type Student = {
  _id: string;
  name: string;
  email: string;
  type: string;
  status: string;
};

type Recipient = {
  studentId: string;
  email: string;
};

/* --------------------------------------------
   👉 MAIN COMPONENT
---------------------------------------------- */

export default function AdminSendMailPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [title, setTitle] = useState("");
  const [roomId, setRoomId] = useState("");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [scheduledAt, setScheduledAt] = useState("");
  const [loading, setLoading] = useState(false);
  const [selectedType, setSelectedType] = useState("all");

  const [successModal, setSuccessModal] = useState({
    open: false,
    roomId: "",
  });

  const router = useRouter();

  /* --------------------------------------------
     👉 FETCH STUDENTS
  ---------------------------------------------- */

  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const params: any = { status: "approved" };
        if (selectedType !== "all") params.type = selectedType;

        const res = await axios.get<Student[]>(`${API_BASE}/api/student`, 
          { params }
        );

        setStudents(res.data || []);
      } catch (err) {
        console.error("Failed to load students", err);
      }
    };

    fetchStudents();
  }, [selectedType]);

  /* --------------------------------------------
     👉 TOGGLE STUDENT SELECTION
  ---------------------------------------------- */

  const toggle = (id: string) => {
    const updated = new Set(selected);
    updated.has(id) ? updated.delete(id) : updated.add(id);
    setSelected(updated);
  };

  /* --------------------------------------------
     👉 SUBMIT HANDLER
  ---------------------------------------------- */

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const token = localStorage.getItem("admin-token");

    const recipients: Recipient[] = [];

    for (const sid of selected) {
      const stu = students.find((s) => s._id === sid);
      if (stu) recipients.push({ studentId: sid, email: stu.email });
    }

    try {
      const payload: any = {
        title,
        recipients,
        scheduledAt,
      };

      if (roomId) payload.roomId = roomId;

        const res = await axios.post(`${API_BASE}/api/conference`, 
        payload,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const createdRoomId = res.data.roomId;

      setSuccessModal({ open: true, roomId: createdRoomId });

      // Reset form
      setTitle("");
      setRoomId("");
      setSelected(new Set());
      setScheduledAt("");
    } catch (err: any) {
      console.error(err);
      alert(err?.response?.data?.message || "Failed to create conference");
    } finally {
      setLoading(false);
    }
  };

  /* --------------------------------------------
     👉 UI
  ---------------------------------------------- */

  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 py-10 px-6 flex justify-center">
      <div className="w-full max-w-3xl">
        <div className="rounded-3xl shadow-2xl border border-gray-200 dark:border-white/20 bg-white/70 dark:bg-white/10 backdrop-blur-xl p-8">
          <h2 className="text-2xl md:text-3xl font-extrabold text-gray-900 dark:text-white mb-6 text-center">
            Create Conference Room & Email Students
          </h2>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Room ID */}
            <div>
              <label className="block font-semibold text-gray-800 dark:text-gray-200 mb-2">
                Room ID (optional — 3-6 digits)
              </label>
              <input
                value={roomId}
                onChange={(e) =>
                  setRoomId(e.target.value.replace(/[^0-9]/g, ""))
                }
                placeholder="e.g. 345"
                className="w-full rounded-lg border px-3 py-2 bg-white/60 dark:bg-gray-900 focus:ring-2 focus:ring-amber-500"
              />
            </div>

            {/* Title */}
            <div>
              <label className="block font-semibold text-gray-800 dark:text-gray-200 mb-2">
                Title
              </label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Conference title"
                className="w-full rounded-lg border px-3 py-2 bg-white/60 dark:bg-gray-900 focus:ring-2 focus:ring-amber-500"
              />
            </div>

            {/* Schedule */}
            <div>
              <label className="block font-semibold text-gray-800 dark:text-gray-200 mb-2">
                Schedule (optional)
              </label>
              <input
                type="datetime-local"
                value={scheduledAt}
                onChange={(e) => setScheduledAt(e.target.value)}
                className="w-full rounded-lg border px-3 py-2 bg-white/60 dark:bg-gray-900 focus:ring-2 focus:ring-amber-500"
              />
            </div>

            {/* Recipients */}
            <div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-end mb-3">
                <div>
                  <label className="block font-semibold text-gray-800 dark:text-gray-200 mb-2">
                    Filter by Course Type
                  </label>
                  <select
                    value={selectedType}
                    onChange={(e) => setSelectedType(e.target.value)}
                    className="w-full rounded-lg border px-3 py-2 bg-white/60 dark:bg-gray-900 focus:ring-2 focus:ring-amber-500"
                  >
                    <option value="all">All Types</option>
                    <option value="hifth">Hifth</option>
                    <option value="nazra">Nazra</option>
                    <option value="tajweed">Tajweed</option>
                    <option value="kitab">Kitab</option>
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className="block font-semibold text-gray-800 dark:text-gray-200 mb-2">
                    Select Recipients (only approved students shown)
                  </label>
                </div>
              </div>

              <div className="max-h-64 overflow-auto border rounded-lg p-3 bg-white/50 dark:bg-gray-900/50">
                {students.map((s) => (
                  <label
                    key={s._id}
                    className="flex items-center gap-3 py-1 px-2 rounded hover:bg-amber-50 dark:hover:bg-amber-500/10 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={selected.has(s._id)}
                      onChange={() => toggle(s._id)}
                      className="accent-amber-600"
                    />
                    <span className="text-gray-800 dark:text-gray-200">
                      {s.name || s.email}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            {/* Submit */}
            <div className="flex justify-center">
              <button
                type="submit"
                disabled={loading}
                className={`px-6 py-2 rounded-lg text-white font-bold transition ${
                  loading
                    ? "bg-gray-400 cursor-not-allowed"
                    : "bg-amber-600 hover:bg-amber-700"
                }`}
              >
                {loading ? "Creating..." : "Create & Send"}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Background Glow */}
      <div className="absolute inset-0 -z-10 blur-[120px] opacity-20 bg-gradient-to-r from-amber-500 to-yellow-400 pointer-events-none" />

      {/* SUCCESS MODAL */}
      {successModal.open && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-900 p-8 rounded-xl shadow-xl w-[90%] max-w-md animate-fadeIn">
            <h3 className="text-xl font-bold mb-4 text-center text-gray-900 dark:text-white">
              🎉 Conference Created Successfully!
            </h3>
            <p className="text-center text-gray-700 dark:text-gray-300 mb-6">
              Room ID:{" "}
              <span className="font-semibold">{successModal.roomId}</span>
            </p>

            <button
              onClick={() =>
                router.push(`/student/video/room/${successModal.roomId}`)
              }
              className="w-full py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-lg transition"
            >
              Go to Room
            </button>

            <button
              onClick={() => setSuccessModal({ open: false, roomId: "" })}
              className="w-full mt-3 py-2 bg-gray-500 hover:bg-gray-600 text-white rounded-lg"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
