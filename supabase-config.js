
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = "https://yolzrzmpkkfvgsfnvrou.supabase.co";

const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_t7zLHMZDdg2bNeBaScwg9w_IMWm2EBY";

export const supabase = createClient(
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY
);
