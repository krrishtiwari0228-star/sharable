import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";
export const revalidate = 0;

function errorResponse(message: string, status: number) {
  return NextResponse.json({ error: message }, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

export async function GET(request: NextRequest) {
  const match = (request.headers.get("authorization") || "").match(/^Bearer\s+(.+)$/i);
  if (!match) return errorResponse("Sign in to download your data.", 401);

  const url = process.env.SUPABASE_URL;
  const anonKey = process.env.NEXT_SUPABASE_ANON_KEY;
  if (!url || !anonKey) return errorResponse("Data export is not configured.", 503);

  const supabase = createClient(url, anonKey, {
    global: { headers: { Authorization: `Bearer ${match[1]}` } },
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
  const { data: authData, error: authError } = await supabase.auth.getUser(match[1]);
  if (authError || !authData.user) return errorResponse("Your session is invalid or expired.", 401);

  const user = authData.user;
  const [profileResult, dealerResult, distributorResult, noticeResult, requestResult, notificationResult] = await Promise.all([
    supabase.from("profiles").select("id,role,full_name,phone,email,created_at").eq("id", user.id).maybeSingle(),
    supabase.from("dealer_profiles").select("user_id,distributor_id,store_name,contact_name,address,city,pin_code,gst_number,billing_address,review_status,created_at").eq("user_id", user.id).maybeSingle(),
    supabase.from("distributors").select("id,business_name,slug,contact_phone,contact_email,billing_address,gst_number,created_at").eq("owner_id", user.id).maybeSingle(),
    supabase.from("privacy_notice_acknowledgements").select("notice_version,terms_version,acknowledged_at,source").eq("user_id", user.id).order("acknowledged_at", { ascending: true }),
    supabase.from("privacy_requests").select("id,request_type,description,status,response_to_user,submitted_at,updated_at").eq("user_id", user.id).order("submitted_at", { ascending: false }),
    supabase.from("notifications").select("id,title,message,read_at,created_at").eq("recipient_id", user.id).order("created_at", { ascending: false }).limit(500),
  ]);

  const failed = [profileResult, dealerResult, distributorResult, noticeResult, requestResult, notificationResult].find(result => result.error);
  if (failed?.error) return errorResponse("Could not assemble your export. Apply the privacy migration and verify your account permissions.", 503);

  const payload = {
    exported_at: new Date().toISOString(),
    account: {
      id: user.id,
      email: user.email ?? null,
      created_at: user.created_at,
      last_sign_in_at: user.last_sign_in_at ?? null,
    },
    profile: profileResult.data,
    dealer_profile: dealerResult.data,
    distributor_profile: distributorResult.data,
    privacy_notice_acknowledgements: noticeResult.data ?? [],
    privacy_requests: requestResult.data ?? [],
    notifications: notificationResult.data ?? [],
    scope_note: "This export contains personal account and workspace records available to this signed-in account. Business, order, tax and accounting records may be retained where required by law or necessary to complete or document transactions. Contact the privacy team if you believe relevant personal data is missing.",
  };

  return new NextResponse(JSON.stringify(payload, null, 2), {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": 'attachment; filename="supplydesk-personal-data.json"',
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
