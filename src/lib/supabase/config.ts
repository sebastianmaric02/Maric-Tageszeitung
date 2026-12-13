/**
 * Vorbereitung Supabase (noch nicht aktiv).
 *
 * Nächste Schritte, wenn Supabase angebunden wird:
 *   1. `npm install @supabase/supabase-js`
 *   2. Werte in `.env.local` setzen (siehe `.env.example`)
 *   3. Tabellen gemäss `schema.sql` anlegen
 *   4. In `src/lib/articles.ts` die Demo-Daten durch Abfragen ersetzen
 */

export const supabaseConfig = {
  url: process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
  anonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "",
};

export function isSupabaseConfigured(): boolean {
  return Boolean(supabaseConfig.url && supabaseConfig.anonKey);
}
