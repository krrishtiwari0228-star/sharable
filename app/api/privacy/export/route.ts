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
  const [profileResult, dealerResult, distributorResult, noticeResult, requestResult] = await Promise.all([
    supabase.from("profiles").select("id,role,full_name,phone,email,created_at").eq("id", user.id).maybeSingle(),
    supabase.from("dealer_profiles").select("user_id,distributor_id,store_name,contact_name,address,city,pin_code,gst_number,billing_address,review_status,created_at").eq("user_id", user.id).maybeSingle(),
    supabase.from("distributors").select("id,business_name,slug,contact_phone,contact_email,billing_address,gst_number,created_at").eq("owner_id", user.id).maybeSingle(),
    supabase.from("privacy_notice_acknowledgements").select("notice_version,terms_version,acknowledged_at,source").eq("user_id", user.id).order("acknowledged_at", { ascending: true }),
    supabase.from("privacy_requests").select("id,request_type,description,status,response_to_user,submitted_at,updated_at").eq("user_id", user.id).order("submitted_at", { ascending: false }),
  ]);

  const failed = [profileResult, dealerResult, distributorResult, noticeResult, requestResult].find(result => result.error);
  if (failed?.error) return errorResponse("Could not assemble your export. Apply the privacy migration and verify your account permissions.", 503);

  const notifications: unknown[] = [];
  for (let offset = 0; ; offset += 500) {
    const { data, error } = await supabase.from("notifications")
      .select("id,title,message,read_at,created_at")
      .eq("recipient_id", user.id)
      .order("created_at", { ascending: true })
      .range(offset, offset + 499);
    if (error) return errorResponse("Could not export your notifications.", 503);
    notifications.push(...(data ?? []));
    if (!data || data.length < 500) break;
  }

  const orders: unknown[] = [];
  const orderIds: string[] = [];
  if (profileResult.data?.role === "dealer") {
    for (let offset = 0; ; offset += 500) {
      const { data, error } = await supabase.from("orders")
        .select("id,order_number,status,delivery_address,billing_address,dealer_note,subtotal,discount_total,tax_total,grand_total,created_at,updated_at")
        .eq("dealer_id", user.id)
        .order("created_at", { ascending: true })
        .range(offset, offset + 499);
      if (error) return errorResponse("Could not export your orders.", 503);
      for (const row of data ?? []) {
        orders.push(row);
        orderIds.push(row.id);
      }
      if (!data || data.length < 500) break;
    }
  }

  const orderItems: unknown[] = [];
  for (let offset = 0; offset < orderIds.length; offset += 200) {
    const batch = orderIds.slice(offset, offset + 200);
    const { data, error } = await supabase.from("order_items")
      .select("order_id,product_name_snapshot,brand_snapshot,sku_snapshot,unit_label_snapshot,pieces_per_unit_snapshot,quantity,unit_price,discount_percent_snapshot,line_total")
      .in("order_id", batch);
    if (error) return errorResponse("Could not export your order items.", 503);
    orderItems.push(...(data ?? []));
  }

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
    orders,
    order_items: orderItems,
    notifications,
    scope_note: "This export contains account, dealer workspace, own dealer-order, notification and privacy-request records available to this signed-in account under current access controls. It does not include other users' personal data or distributor-side order records relating to other dealers. Some business, tax, accounting and dispute records may be retained where required by law or necessary to complete or document transactions. Contact the privacy team if you believe relevant personal data is missing.",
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
