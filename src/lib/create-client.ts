import { createClient } from "@supabase/supabase-js";

import type { Environment } from "@/env";

export function createAppClient(env: Environment) {
  const supabase = createClient(env.SUPABASE_URL!, env.SUPABASE_ANON_KEY!);

  return { supabase };
}
