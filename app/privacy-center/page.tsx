"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { getSupabaseBrowserClient } from "@/lib/supabase";

type RequestItem = {
  id: string;
  request_type: string;
  description: string;
  status: string;
  response_to_user: string | null;
  submitted_at: string;
  updated_at: string;
};

const requestOptions = [
  { value: "access", label: "Access / copy of my personal data" },
  { value: "correction", label: "Correction or update" },
  { value: "erasure", label: "Erasure / deletion request" },
  { value: "withdrawal", label: "Withdraw consent" },
  { value: "grievance", label: "Privacy grievance" },
];

export default function PrivacyCenterPage() {
  const [requests, setRequests] = useState<RequestItem[]>([]);
  const [requestType, setRequestType] = useState("access");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function getToken() {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) throw new Error("Account service is not configured.");
    const { data, error } = await supabase.auth.getSession();
    if (error || !data.session?.access_token) throw new Error("Sign in to use the Privacy Centre.");
    return data.session.access_token;
  }

  const loadRequests = useCallback(async () => {
    try {
      const token = await getToken();
      const response = await fetch("/api/privacy/requests", {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not load privacy requests.");
      setRequests(data.requests ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load privacy requests.");
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { void loadRequests(); }, [loadRequests]);

  async function submitRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true); setError(""); setMessage("");
    try {
      const token = await getToken();
      const response = await fetch("/api/privacy/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ request_type: requestType, description }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not submit your request.");
      setDescription("");
      setMessage(`Request submitted. Reference: ${data.request.id}`);
      await loadRequests();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not submit your request.");
    } finally { setSubmitting(false); }
  }

  async function downloadExport() {
    setError(""); setMessage("");
    try {
      const token = await getToken();
      const response = await fetch("/api/privacy/export", {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Could not export your data.");
      }
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url; anchor.download = "supplydesk-personal-data.json";
      document.body.appendChild(anchor); anchor.click(); anchor.remove();
      URL.revokeObjectURL(url);
      setMessage("Your personal data export has been prepared.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not export your data.");
    }
  }

  return <main className="legal-page"><section className="legal-card privacy-center">
    <Link className="legal-back" href="/">← Back to SupplyDesk</Link>
    <span className="legal-eyebrow">SUPPLYDESK · DATA RIGHTS</span>
    <h1>Privacy Centre</h1>
    <p className="legal-intro">Use this page to request a copy of your personal data, ask us to correct or erase it, withdraw consent where consent is the basis for processing, or raise a privacy grievance.</p>
    <div className="legal-review-note"><strong>Important</strong><span>Some order, tax, accounting or dispute records may need to be retained where required by law. Submitting a request does not automatically delete records or cancel an order. Grievances are to be resolved within the published period, which must not exceed 90 days. The operator must staff and monitor the grievance process; this form currently records requests but does not itself complete them.</span></div>
    <div className="privacy-export-row"><div><strong>Download your data</strong><p>Prepare a JSON copy of personal account and workspace information available to your signed-in account.</p></div><button type="button" className="privacy-action" onClick={downloadExport}>Download my data</button></div>
    <form className="privacy-request-form" onSubmit={submitRequest}>
      <h2>Submit a privacy request</h2>
      <label>Request type<select value={requestType} onChange={e=>setRequestType(e.target.value)}>{requestOptions.map(option=><option key={option.value} value={option.value}>{option.label}</option>)}</select></label>
      <label>Details<textarea value={description} onChange={e=>setDescription(e.target.value)} rows={4} maxLength={2000} placeholder={requestType === "access" ? "Optional: specify the information you want a copy of." : "Describe the correction, erasure, withdrawal or grievance request."} required={requestType !== "access"}/></label>
      <button type="submit" className="privacy-action" disabled={submitting}>{submitting ? "Submitting…" : "Submit request"}</button>
    </form>
    {message && <p className="privacy-success" role="status">{message}</p>}
    {error && <p className="privacy-error" role="alert">{error}</p>}
    <div className="privacy-request-history"><h2>My requests</h2>{loading ? <p>Loading requests…</p> : requests.length ? requests.map(item=><article key={item.id} className="privacy-request-item"><div><strong>{requestOptions.find(option=>option.value===item.request_type)?.label ?? item.request_type}</strong><span>{new Date(item.submitted_at).toLocaleString()}</span></div><span className="privacy-request-status">{item.status.replaceAll("_"," ")}</span>{item.description && <p>{item.description}</p>}{item.response_to_user && <p className="privacy-response">{item.response_to_user}</p>}<small>Reference: {item.id}</small></article>) : <p>No privacy requests submitted yet.</p>}</div>
    <p className="privacy-contact-note">For help, contact the privacy/grievance contact listed in the <Link href="/legal/privacy">Privacy Policy</Link>. That contact must be completed and monitored by the SupplyDesk operator.</p>
  </section></main>;
}
