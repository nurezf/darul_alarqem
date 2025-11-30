"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import API_BASE from "../lib/api";

export default function ConferenceLinks({ token }: { token?: string }) {
  const [confs, setConfs] = useState<any[]>([]);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await axios.get(`${API_BASE}/api/conference/my`, {
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        });
        setConfs(res.data || []);
      } catch (err) {
        console.error("Failed to load conferences", err);
      }
    };
    fetch();
  }, [token]);

  if (!confs || confs.length === 0) return null;

  return (
    <div className="mb-6">
      <h3 className="text-lg font-semibold mb-2">Invited Conferences</h3>
      <div className="space-y-2">
        {confs.map((c) => (
          <div
            key={c._id}
            className="p-3 border rounded flex items-center justify-between"
          >
            <div>
              <div className="font-medium">{c.title}</div>
              {c.scheduledAt && (
                <div className="text-sm text-muted-foreground">
                  {new Date(c.scheduledAt).toLocaleString()}
                </div>
              )}
            </div>
            <a
              href={c.link}
              target="_blank"
              rel="noreferrer"
              className="px-3 py-1 bg-green-600 text-white rounded"
            >
              Join
            </a>
          </div>
        ))}
      </div>
    </div>
  );
}
