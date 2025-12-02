"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import API_BASE from "@/lib/api";
import { toast } from "sonner";

import { Spinner } from "@/components/ui/spinner";
import { Button } from "@/components/ui/button";

export default function Page() {
  const [token, setToken] = useState<string | null>(null);
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const router = useRouter();

  // Load token
  useEffect(() => {
    const stored = localStorage.getItem("token");
    if (!stored) {
      router.replace("/login");
      return;
    }
    setToken(stored);
  }, [router]);

  // Fetch profile
  useEffect(() => {
    if (!token) return;

    const fetchProfile = async () => {
      try {
        const res = await axios.get(`${API_BASE}/api/student/profile`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        setProfile(res.data);
      } catch (error) {
        console.error("Failed to fetch profile", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [token]);

  // Update handler
  const handleUpdate = async (e: any) => {
    e.preventDefault();

    try {
      const res = await axios.put(
        `${API_BASE}/api/student/profile/update`,
        profile,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      toast.success("Profile updated successfully");
      router.refresh();
    } catch (error) {
      console.error("Update failed", error);
      alert("Error updating profile");
    }
  };

  if (loading)
    return (
      <div className="p-6">
        <Button disabled>
          <Spinner />
          loading your profile...
        </Button>
      </div>
    );
  if (!profile) return <p className="p-6">Unable to load profile.</p>;

  return (
    <div className="p-8 max-w-xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Update Profile</h1>

      <form onSubmit={handleUpdate} className="space-y-4">
        {/* Name */}
        <div>
          <label className="font-semibold">Name</label>
          <input
            type="text"
            className="w-full p-2 border rounded"
            value={profile.name || ""}
            onChange={(e) => setProfile({ ...profile, name: e.target.value })}
          />
        </div>

        {/* Email */}
        {/* <div>
          <label className="font-semibold">Email</label>
          <input
            type="email"
            className="w-full p-2 border rounded"
            value={profile.email || ""}
            onChange={(e) => setProfile({ ...profile, email: e.target.value })}
          />
        </div> */}

        {/* Phone */}
        <div>
          <label className="font-semibold">Phone</label>
          <input
            type="text"
            className="w-full p-2 border rounded"
            value={profile.phone || ""}
            onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
          />
        </div>

        {/* Address */}
        <div>
          <label className="font-semibold">Address</label>
          <input
            type="text"
            className="w-full p-2 border rounded"
            value={profile.address || ""}
            onChange={(e) =>
              setProfile({ ...profile, address: e.target.value })
            }
          />
        </div>

        {/* Age */}
        <div>
          <label className="font-semibold">Age</label>
          <input
            type="number"
            className="w-full p-2 border rounded"
            value={profile.age || ""}
            onChange={(e) =>
              setProfile({ ...profile, age: Number(e.target.value) })
            }
          />
        </div>

        {/* Gender */}
        <div>
          <label className="font-semibold">Gender</label>
          <select
            className="w-full p-2 border rounded"
            value={profile.gender || ""}
            onChange={(e) => setProfile({ ...profile, gender: e.target.value })}
          >
            <option value="">Select</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
          </select>
        </div>

        {/* Password */}
        {/* <div>
          <label className="font-semibold">Password</label>
          <input
            type="password"
            className="w-full p-2 border rounded"
            placeholder="Enter new password"
            onChange={(e) =>
              setProfile({ ...profile, password: e.target.value })
            }
          />
        </div> */}

        <button
          type="submit"
          className="w-full bg-amber-600 text-white py-2 rounded hover:bg-amber-700"
        >
          Update Profile
        </button>
      </form>
    </div>
  );
}
