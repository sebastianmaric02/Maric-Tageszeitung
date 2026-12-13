/**
 * Vorbereitung Claude API (noch nicht aktiv).
 *
 * Geplante Einsatzgebiete:
 *   – Zusammenfassungen («Das Wichtigste in Kürze»)
 *   – Einordnung von Hintergrundartikeln
 *   – Persönliches Morgenbriefing aus dem Archiv
 *
 * Wichtig: Der API-Schlüssel darf nur serverseitig verwendet werden
 * (Server Components, Route Handlers, Server Actions) – niemals im Browser.
 *
 * Aktivierung in Phase 2:
 *   1. `npm install @anthropic-ai/sdk`
 *   2. `ANTHROPIC_API_KEY` in `.env.local` setzen
 *   3. `summarizeArticle` wie im Kommentar unten implementieren
 */

import "server-only";

export const claudeConfig = {
  model: process.env.CLAUDE_MODEL ?? "claude-haiku-5-5",
  maxTokens: 16000,
};

export function isClaudeConfigured(): boolean {
  return Boolean(process.env.ANTHROPIC_API_KEY);
}

export interface SummaryRequest {
  title: string;
  body: string[];
}

/**
 * Platzhalter. Spätere Implementierung (Skizze):
 *
 *   import Anthropic from "@anthropic-ai/sdk";
 *   const client = new Anthropic();
 *   const response = await client.messages.create({
 *     model: claudeConfig.model,
 *     max_tokens: claudeConfig.maxTokens,
 *     system: "Du fasst Zeitungsartikel sachlich auf Deutsch (Schweizer Rechtschreibung) zusammen.",
 *     messages: [{ role: "user", content: `${req.title}\n\n${req.body.join("\n\n")}` }],
 *   });
 *   // Antwort über response.content (Blöcke vom Typ "text") auslesen
 */
export async function summarizeArticle(req: SummaryRequest): Promise<string> {
  void req;
  throw new Error("Claude API ist noch nicht konfiguriert (Phase 2).");
}
