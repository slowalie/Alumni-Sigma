import { cacheLife } from "next/cache";
import { createClient } from "@supabase/supabase-js";

export type NetworkStats = {
  alumni: number; countries: number; promos: number; promo_min: number | null; promo_max: number | null;
};

// Totaux publics de l'accueil (agrégats uniquement), mis en cache une heure : l'accueil reste pré-rendu.
export async function getNetworkStats(): Promise<NetworkStats | null> {
  "use cache";
  cacheLife("hours");
  const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data, error } = await supabase.rpc("network_stats").single();
  return error ? null : (data as NetworkStats);
}
