"use client";

import { useEffect, useState } from "react";

interface DegreeReq {
  _id: string;
  requestId: string;
  name: string;
  email?: string;
  phone?: string;
  address: string;
  admissionYear: string;
  course: string;
  branch: string;
  aadharNumber: string;
  documentType: string;
  institution: string;
  status: string;
  createdAt: string;
}

const STATUS_OPTIONS = ["Pending", "Verified", "Dispatched", "Delivered", "Rejected"];

export default function DegreeRequestsPage() {
  const [requests, setRequests] = useState<DegreeReq[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/degree-request");
      const data = await res.json();
      if (Array.isArray(data)) setRequests(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const updateStatus = async (_id: string, status: string) => {
    try {
      const res = await fetch("/api/degree-request", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ _id, status }),
      });
      if (res.ok) {
        setRequests((prev) => prev.map((r) => (r._id === _id ? { ...r, status } : r)));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const deleteRequest = async (_id: string) => {
    if (!confirm("Delete this degree/marksheet request?")) return;
    try {
      const res = await fetch(`/api/degree-request?id=${_id}`, { method: "DELETE" });
      if (res.ok) {
        setRequests((prev) => prev.filter((r) => r._id !== _id));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const filtered = requests.filter((r) => {
    const q = search.toLowerCase();
    return (
      r.name?.toLowerCase().includes(q) ||
      r.requestId?.toLowerCase().includes(q) ||
      r.aadharNumber?.includes(q) ||
      r.course?.toLowerCase().includes(q) ||
      r.branch?.toLowerCase().includes(q) ||
      r.institution?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Degree &amp; Marksheet Requests</h1>
          <p className="text-sm text-slate-500 mt-1">
            Requests submitted from Seglko, SSITM, and SITM (forwarded to ceo@admissionx.info)
          </p>
        </div>
        <div className="flex items-center gap-3">
          <input
            type="text"
            placeholder="Search name, ID, Aadhar, course..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="px-3.5 py-2 text-sm border border-slate-200 rounded-lg bg-white w-64 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            onClick={fetchRequests}
            className="px-4 py-2 text-sm font-semibold text-white bg-blue-700 rounded-lg hover:bg-blue-800"
          >
            Refresh
          </button>
        </div>
      </div>

      {loading ? (
        <div className="bg-white rounded-xl border border-slate-200 p-10 text-center text-slate-500">
          Loading degree &amp; marksheet requests...
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-10 text-center text-slate-500">
          No degree or marksheet requests found.
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                <th className="py-3 px-4">Request ID</th>
                <th className="py-3 px-4">Student Name</th>
                <th className="py-3 px-4">Academic Details</th>
                <th className="py-3 px-4">Aadhar Number</th>
                <th className="py-3 px-4">Delivery Address</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((req) => (
                <tr key={req._id} className="hover:bg-slate-50/70 align-top">
                  <td className="py-3.5 px-4 font-bold text-blue-700 whitespace-nowrap">
                    {req.requestId}
                    <div className="text-xs font-normal text-slate-400 mt-0.5">
                      {req.createdAt ? new Date(req.createdAt).toLocaleDateString() : ""}
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="font-semibold text-slate-900">{req.name}</div>
                    {req.phone && <div className="text-xs text-slate-500">{req.phone}</div>}
                    {req.email && <div className="text-xs text-slate-500">{req.email}</div>}
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="font-medium text-slate-800">
                      {req.course} — {req.branch}
                    </div>
                    <div className="text-xs text-slate-500">
                      Admission: {req.admissionYear} &bull; {req.documentType}
                    </div>
                    <div className="text-xs text-slate-400 mt-0.5">{req.institution}</div>
                  </td>
                  <td className="py-3.5 px-4 font-mono text-xs font-semibold text-slate-800 whitespace-nowrap">
                    {req.aadharNumber?.replace(/(\d{4})(\d{4})(\d{4})/, "$1 $2 $3")}
                  </td>
                  <td className="py-3.5 px-4 max-w-xs text-xs text-slate-600 leading-relaxed">
                    {req.address}
                  </td>
                  <td className="py-3.5 px-4">
                    <select
                      value={req.status || "Pending"}
                      onChange={(e) => updateStatus(req._id, e.target.value)}
                      className="px-2.5 py-1.5 text-xs font-semibold border border-slate-200 rounded-md bg-white text-slate-700"
                    >
                      {STATUS_OPTIONS.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <button
                      onClick={() => deleteRequest(req._id)}
                      className="text-xs font-semibold text-red-600 hover:text-red-800"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
