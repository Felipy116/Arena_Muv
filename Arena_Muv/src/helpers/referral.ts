import { supabase } from "../lib/supabase"

export const generateReferralCode = (name: string) => {
  const prefix = name.slice(0, 3).toUpperCase().padEnd(3, 'X');
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `${prefix}-${random}`;
};

// pegar código da URL (?ref=ABC123)
export function getReferralCodeFromUrl() {
  const params = new URLSearchParams(window.location.search)
  return params.get('ref')
}

// converter código → ID
export async function getReferrerId(ref: string | null) {
  if (!ref) return null

  const { data } = await supabase
    .from("profiles")
    .select("id")
    .eq("user_referral_code", ref)
    .single()

  return data?.id || null
}