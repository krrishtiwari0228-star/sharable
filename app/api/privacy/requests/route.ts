import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const REQUEST_TYPES = new Set(["access", "correction", "erasure", "withdrawal", "grievance"]);

function errorResponse(message: string, status: number) {
  return NextResponse.json({ error: message }, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

async function getContext(request: NextRequest) {
  const match = (request.headers.get("authorization") || "").match(/^Bearer\s+(.+)$/i);
  if (!match) return { error: errorResponse("Sign in to submit or view a privacy request.", 401) } as const;

  const url = process.env.SUPABASE_URL;
  const anonKey = process.env.NEXT_SUPABASE_ANON_KEY;
  if (!url || !anonKey) return { error: errorResponse("Privacy request service is not configured.", 503) } as const;

  const supabase = createClient(url, anonKey, {
    global: { headers: { Authorization: `Bearer ${match[1]}` } },
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
  const { data, error } = await supabase.auth.getUser(match[1]);
  if (error || !data.user) return { error: errorResponse("Your session is invalid or expired.", 401) } as const;
  return { supabase, user: data.user } as const;
}

export async function GET(request: NextRequest) {
  const context = await getContext(request);
  if ("error" in context) return context.error;
  const { data, error } = await context.supabase
    .from("privacy_requests")
    .select("id,request_type,description,status,response_to_user,submitted_at,updated_at")
    .eq("user_id", context.user.id)
    .order("submitted_at", { ascending: false })
    .limit(50);

  if (error) return errorResponse("Could not load privacy requests. Apply the privacy migration and try again.", 503);
  return NextResponse.json({ requests: data ?? [] }, {
    headers: { "Cache-Control": "private, no-store" },
  });
}

export async function POST(request: NextRequest) {
  const context = await getContext(request);
  if ("error" in context) return context.error;

  let body: { request_type?: unknown; description?: unknown };
  try { body = await request.json(); }
  catch { return errorResponse("Request body must be valid JSON.", 400); }

  const requestType = typeof body.request_type === "string" ? body.request_type : "";
  const description = typeof body.description === "string" ? body.description.trim() : "";
  if (!REQUEST_TYPES.has(requestType)) return errorResponse("Choose a valid privacy request type.", 400);
  if (description.length > 2000) return errorResponse("Description must be 2,000 characters or fewer.", 400);
  if (requestType !== "access" && !description) {
    return errorResponse("Add enough detail for the team to identify and process this request.", 400);
  }

  const { data, error } = await context.supabase
    .from("privacy_requests")
    .insert({
      user_id: context.user.id,
      request_type: requestType,
      description,
    })
    .select("id,request_type,status,submitted_at")
    .single();

  if (error) return errorResponse("Could not submit your request. Apply the privacy migration and try again.", 503);
  return NextResponse.json({ request: data }, {
    status: 201,
    headers: { "Cache-Control": "no-store" },
  });
}
