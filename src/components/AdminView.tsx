import React, { useEffect, useMemo, useState } from "react";
import { motion } from "motion/react";
import { BarChart3, CalendarCheck, CheckCircle2, Lock, Search, Trash2, Users } from "lucide-react";

type SubmissionStatus = "New" | "Contacted" | "Scheduled" | "Completed";
type SubmissionKind = "consultations" | "bookings";

interface BaseSubmission {
  id: string;
  fullName?: string;
  email?: string;
  phone?: string;
  service?: string;
  serviceSelected?: string;
  message?: string;
  status?: SubmissionStatus;
  bookingStatus?: string;
  appointmentDate?: string;
  appointmentTime?: string;
  createdAt?: string;
  submissionDate?: string;
  updatedAt?: string;
}

const ADMIN_TOKEN_KEY = "elara_admin_token";
const statuses: SubmissionStatus[] = ["New", "Contacted", "Scheduled", "Completed"];

function submissionDate(item: BaseSubmission) {
  return item.createdAt || item.submissionDate || item.updatedAt || "";
}

function displayStatus(item: BaseSubmission): SubmissionStatus {
  return statuses.includes(item.status as SubmissionStatus)
    ? (item.status as SubmissionStatus)
    : statuses.includes(item.bookingStatus as SubmissionStatus)
      ? (item.bookingStatus as SubmissionStatus)
      : "New";
}

export default function AdminView() {
  const [token, setToken] = useState(() => window.localStorage.getItem(ADMIN_TOKEN_KEY) || "");
  const [password, setPassword] = useState("");
  const [consultations, setConsultations] = useState<BaseSubmission[]>([]);
  const [bookings, setBookings] = useState<BaseSubmission[]>([]);
  const [activeKind, setActiveKind] = useState<SubmissionKind>("consultations");
  const [statusFilter, setStatusFilter] = useState<SubmissionStatus | "All">("All");
  const [query, setQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const loadSubmissions = async (activeToken = token) => {
    if (!activeToken) return;
    setIsLoading(true);
    setErrorMsg("");
    try {
      const response = await fetch("/api/admin/submissions", {
        headers: { "x-admin-token": activeToken },
      });
      if (!response.ok) {
        if (response.status === 401) {
          window.localStorage.removeItem(ADMIN_TOKEN_KEY);
          setToken("");
        }
        throw new Error("Unable to load administrator submissions.");
      }
      const data = await response.json();
      setConsultations(data.consultations || []);
      setBookings(data.bookings || []);
    } catch (error: any) {
      setErrorMsg(error.message || "Unable to load administrator submissions.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadSubmissions();
  }, [token]);

  const handleLogin = async (event: React.FormEvent) => {
    event.preventDefault();
    setIsLoading(true);
    setErrorMsg("");
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Invalid administrator password.");
      }
      window.localStorage.setItem(ADMIN_TOKEN_KEY, data.token);
      setToken(data.token);
      setPassword("");
    } catch (error: any) {
      setErrorMsg(error.message || "Invalid administrator password.");
    } finally {
      setIsLoading(false);
    }
  };

  const updateStatus = async (kind: SubmissionKind, id: string, status: SubmissionStatus) => {
    const collection = kind === "bookings" ? "bookings" : "consultations";
    await fetch(`/api/admin/submissions/${collection}/${id}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", "x-admin-token": token },
      body: JSON.stringify({ status }),
    });
    await loadSubmissions();
  };

  const deleteItem = async (kind: SubmissionKind, id: string) => {
    if (!window.confirm("Delete this submission permanently?")) return;
    const collection = kind === "bookings" ? "bookings" : "consultations";
    await fetch(`/api/admin/submissions/${collection}/${id}`, {
      method: "DELETE",
      headers: { "x-admin-token": token },
    });
    await loadSubmissions();
  };

  const currentItems = activeKind === "consultations" ? consultations : bookings;
  const filteredItems = useMemo(() => {
    const normalizedQuery = query.toLowerCase().trim();
    return currentItems.filter((item) => {
      const matchesStatus = statusFilter === "All" || displayStatus(item) === statusFilter;
      const haystack = [item.fullName, item.email, item.phone, item.service, item.serviceSelected, item.message, item.id]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return matchesStatus && (!normalizedQuery || haystack.includes(normalizedQuery));
    });
  }, [currentItems, query, statusFilter]);

  const stats = [
    { label: "Total Consultations", value: consultations.length, icon: Users },
    { label: "Total Bookings", value: bookings.length, icon: CalendarCheck },
    { label: "New Requests", value: [...consultations, ...bookings].filter((item) => displayStatus(item) === "New").length, icon: BarChart3 },
  ];

  if (!token) {
    return (
      <div className="mx-auto flex min-h-[70vh] max-w-xl items-center px-4 py-16 sm:px-6 lg:px-8">
        <motion.form
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          onSubmit={handleLogin}
          className="w-full rounded-[2rem] border border-organic-200 bg-white p-8 shadow-xl sm:p-10"
        >
          <div className="mb-8 text-center">
            <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-organic-100 text-organic-600">
              <Lock className="h-6 w-6" />
            </div>
            <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-organic-500">Secure Access</span>
            <h1 className="mt-3 font-serif text-4xl font-light text-organic-800">Admin Portal</h1>
            <p className="mt-3 text-sm font-light leading-6 text-organic-500">Enter the administrator password to view consultation and booking submissions.</p>
          </div>
          {errorMsg && <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-600">{errorMsg}</div>}
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Administrator password"
            className="mb-4 w-full rounded-xl border border-organic-200 bg-organic-50 px-4 py-3 text-sm text-organic-800 focus:border-organic-600 focus:outline-none focus:ring-1 focus:ring-organic-600"
            required
          />
          <button className="w-full rounded-xl bg-organic-600 px-6 py-4 text-xs font-bold uppercase tracking-widest text-white transition hover:bg-organic-700 disabled:bg-organic-400" disabled={isLoading}>
            {isLoading ? "Verifying..." : "Enter Dashboard"}
          </button>
        </motion.form>
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <span className="font-mono text-xs uppercase tracking-[0.25em] text-organic-600">Elara Operations</span>
          <h1 className="mt-2 font-serif text-4xl font-light text-organic-800 sm:text-5xl">Admin Dashboard</h1>
          <p className="mt-3 max-w-2xl text-sm font-light leading-6 text-organic-500">Review consultation requests, booking submissions, statuses, and customer follow-up needs from one responsive workspace.</p>
        </div>
        <button
          onClick={() => {
            window.localStorage.removeItem(ADMIN_TOKEN_KEY);
            setToken("");
          }}
          className="rounded-full border border-organic-200 bg-white px-5 py-3 text-xs font-semibold uppercase tracking-widest text-organic-600 hover:text-organic-800"
        >
          Sign Out
        </button>
      </div>

      <div className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-3">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="rounded-3xl border border-organic-200 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-widest text-organic-500">{stat.label}</p>
                  <p className="mt-2 font-serif text-4xl font-light text-organic-800">{stat.value}</p>
                </div>
                <div className="rounded-full bg-organic-100 p-3 text-organic-600"><Icon className="h-5 w-5" /></div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="rounded-[2rem] border border-organic-200 bg-white p-4 shadow-sm sm:p-6">
        <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex rounded-2xl border border-organic-200 bg-organic-50 p-1">
            {(["consultations", "bookings"] as SubmissionKind[]).map((kind) => (
              <button
                key={kind}
                onClick={() => setActiveKind(kind)}
                className={`rounded-xl px-4 py-2 text-xs font-semibold uppercase tracking-widest transition ${activeKind === kind ? "bg-organic-600 text-white" : "text-organic-500 hover:text-organic-800"}`}
              >
                {kind}
              </button>
            ))}
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-organic-400" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search submissions"
                className="w-full rounded-xl border border-organic-200 bg-organic-50 py-3 pl-10 pr-4 text-xs text-organic-800 focus:border-organic-600 focus:outline-none sm:w-72"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value as SubmissionStatus | "All")}
              className="rounded-xl border border-organic-200 bg-organic-50 px-4 py-3 text-xs text-organic-800 focus:border-organic-600 focus:outline-none"
            >
              <option value="All">All Statuses</option>
              {statuses.map((status) => <option key={status} value={status}>{status}</option>)}
            </select>
          </div>
        </div>

        {errorMsg && <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-600">{errorMsg}</div>}
        {isLoading ? <div className="py-12 text-center text-sm text-organic-500">Loading submissions...</div> : null}

        <div className="space-y-4">
          {filteredItems.map((item) => (
            <article key={item.id} className="rounded-2xl border border-organic-200 bg-organic-50 p-4 sm:p-5">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div className="min-w-0 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-white px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-organic-600">{displayStatus(item)}</span>
                    <span className="font-mono text-[10px] uppercase tracking-widest text-organic-400">{submissionDate(item) ? new Date(submissionDate(item)).toLocaleString() : "No date"}</span>
                  </div>
                  <h2 className="font-serif text-2xl font-light text-organic-800">{item.fullName || "Unnamed Guest"}</h2>
                  <p className="text-xs text-organic-500">{item.email || "No email"} {item.phone ? `• ${item.phone}` : ""}</p>
                  <p className="text-sm font-medium text-organic-700">{item.service || item.serviceSelected || "No service selected"}</p>
                  {item.appointmentDate && <p className="text-xs text-organic-500">Appointment: {item.appointmentDate} {item.appointmentTime || ""}</p>}
                  {item.message && <p className="max-w-3xl whitespace-pre-wrap text-sm font-light leading-6 text-organic-600">{item.message}</p>}
                  <p className="truncate font-mono text-[10px] uppercase tracking-widest text-organic-400">ID: {item.id}</p>
                </div>
                <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
                  <select
                    value={displayStatus(item)}
                    onChange={(event) => updateStatus(activeKind, item.id, event.target.value as SubmissionStatus)}
                    className="rounded-xl border border-organic-200 bg-white px-4 py-3 text-xs text-organic-800 focus:border-organic-600 focus:outline-none"
                  >
                    {statuses.map((status) => <option key={status} value={status}>{status}</option>)}
                  </select>
                  <button
                    onClick={() => deleteItem(activeKind, item.id)}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-3 text-xs font-semibold uppercase tracking-widest text-red-600 transition hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" /> Delete
                  </button>
                </div>
              </div>
            </article>
          ))}
          {!isLoading && filteredItems.length === 0 && (
            <div className="rounded-2xl border border-dashed border-organic-200 py-12 text-center">
              <CheckCircle2 className="mx-auto mb-3 h-8 w-8 text-organic-300" />
              <p className="text-sm text-organic-500">No submissions match the current filters.</p>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
