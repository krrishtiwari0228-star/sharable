"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Choice = "accepted" | "rejected" | "custom";
const KEY = "supplydesk-cookie-choice-v1";

export default function CookieConsent() {
  const [visible, setVisible] = useState(false);
  const [details, setDetails] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  useEffect(() => {
    try { setVisible(!window.localStorage.getItem(KEY)); } catch { setVisible(true); }
    const openPreferences = () => { setDetails(true); setVisible(true); };
    window.addEventListener("supplydesk:open-cookie-preferences", openPreferences);
    return () => window.removeEventListener("supplydesk:open-cookie-preferences", openPreferences);
  }, []);
  const save = (choice: Choice) => {
    try { window.localStorage.setItem(KEY, JSON.stringify({ choice, analytics: choice === "accepted" || (choice === "custom" && analytics), savedAt: new Date().toISOString() })); } catch { /* Preferences remain session-only if storage is unavailable. */ }
    setVisible(false);
  };
  if (!visible) return null;
  return <aside className="cookie-consent" aria-label="Cookie preferences">
    <div className="cookie-copy"><strong>Privacy choices</strong><p>We use essential storage for sign-in and security. Optional analytics are off unless you choose to allow them. Read our <Link href="/legal/privacy">Privacy Policy</Link> and <Link href="/legal/cookies">Cookie Notice</Link>.</p>
      {details && <label className="cookie-optional"><input type="checkbox" checked={analytics} onChange={e=>setAnalytics(e.target.checked)}/> Allow optional analytics (only applies if an analytics tool is enabled).</label>}
    </div>
    <div className="cookie-actions"><button type="button" className="cookie-settings" onClick={()=>setDetails(v=>!v)}> {details ? "Hide options" : "Preferences"} </button><button type="button" className="cookie-reject" onClick={()=>save("rejected")}>Reject optional</button><button type="button" className="cookie-accept" onClick={()=>save(details ? "custom" : "accepted")}> {details ? "Save choices" : "Accept all"} </button></div>
  </aside>;
}
