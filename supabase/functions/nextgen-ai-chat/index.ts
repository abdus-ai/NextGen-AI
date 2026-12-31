import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

type ChatMessage = { role: "system" | "user" | "assistant"; content: string };
type Provider = "cloudflare" | "openai" | "anthropic" | "gemini" | "qwen" | "deepseek";

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function configuredProviders() {
  const cloudflareAccountId = Deno.env.get("CLOUDFLARE_ACCOUNT_ID");
  const cloudflareToken = Deno.env.get("CLOUDFLARE_API_TOKEN");
  return [
    {
      id: "cloudflare" as const,
      key: cloudflareAccountId && cloudflareToken ? cloudflareToken : undefined,
      model: Deno.env.get("CLOUDFLARE_MODEL") ?? "@cf/zai-org/glm-4.7-flash",
      base: cloudflareAccountId
        ? `https://api.cloudflare.com/client/v4/accounts/${cloudflareAccountId}/ai/v1`
        : "",
    },
    { id: "openai" as const, key: Deno.env.get("OPENAI_API_KEY"), model: Deno.env.get("OPENAI_MODEL"), base: "https://api.openai.com/v1" },
    { id: "anthropic" as const, key: Deno.env.get("ANTHROPIC_API_KEY"), model: Deno.env.get("ANTHROPIC_MODEL"), base: "https://api.anthropic.com/v1" },
    { id: "gemini" as const, key: Deno.env.get("GEMINI_API_KEY"), model: Deno.env.get("GEMINI_MODEL"), base: "https://generativelanguage.googleapis.com/v1beta" },
    { id: "qwen" as const, key: Deno.env.get("QWEN_API_KEY"), model: Deno.env.get("QWEN_MODEL"), base: Deno.env.get("QWEN_BASE_URL") ?? "https://dashscope-intl.aliyuncs.com/compatible-mode/v1" },
    { id: "deepseek" as const, key: Deno.env.get("DEEPSEEK_API_KEY"), model: Deno.env.get("DEEPSEEK_MODEL"), base: "https://api.deepseek.com/v1" },
  ];
}

async function callOpenAICompatible(base: string, key: string, model: string, messages: ChatMessage[]) {
  const response = await fetch(base.replace(/\/$/, "") + "/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ model, messages, temperature: 0.7 }),
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(`Provider returned HTTP ${response.status}: ${JSON.stringify(payload).slice(0, 1200)}`);
  const content = payload?.choices?.[0]?.message?.content;
  if (typeof content !== "string" || !content.trim()) throw new Error("Provider returned an empty answer");
  return content;
}

async function callAnthropic(key: string, model: string, messages: ChatMessage[]) {
  const system = messages.filter(m => m.role === "system").map(m => m.content).join("\n\n");
  const conversation = messages.filter(m => m.role !== "system");
  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "x-api-key": key, "anthropic-version": "2023-06-01", "Content-Type": "application/json" },
    body: JSON.stringify({ model, max_tokens: 2048, ...(system ? { system } : {}), messages: conversation }),
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload?.error?.message ?? `Provider returned HTTP ${response.status}`);
  const content = (payload?.content ?? []).filter((x: any) => x.type === "text").map((x: any) => x.text).join("");
  if (!content.trim()) throw new Error("Provider returned an empty answer");
  return content;
}

async function callGemini(key: string, model: string, messages: ChatMessage[]) {
  const system = messages.filter(m => m.role === "system").map(m => m.content).join("\n\n");
  const contents = messages.filter(m => m.role !== "system").map(m => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: m.content }],
  }));
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(key)}`;
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...(system ? { systemInstruction: { parts: [{ text: system }] } } : {}), contents, generationConfig: { maxOutputTokens: 2048 } }),
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload?.error?.message ?? `Provider returned HTTP ${response.status}`);
  const content = (payload?.candidates?.[0]?.content?.parts ?? []).map((x: any) => x.text ?? "").join("");
  if (!content.trim()) throw new Error("Provider returned an empty answer");
  return content;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  try {
    const authorization = req.headers.get("Authorization") ?? "";
    const token = authorization.replace(/^Bearer\s+/i, "");
    if (!token || token === authorization) return json({ error: "Authentication required" }, 401);

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
    if (!supabaseUrl || !anonKey) return json({ error: "Supabase Auth environment is unavailable" }, 503);
    const supabase = createClient(supabaseUrl, anonKey, { auth: { persistSession: false, autoRefreshToken: false }, global: { headers: { Authorization: `Bearer ${token}` } } });
    const { data: authData, error: authError } = await supabase.auth.getUser(token);
    if (authError || !authData.user) return json({ error: "Invalid or expired session" }, 401);

    const body = await req.json();
    const messages = body?.messages;
    if (!Array.isArray(messages) || messages.length < 1 || messages.length > 30) {
      return json({ error: "messages must contain between 1 and 30 items" }, 400);
    }
    const valid = messages.every((m: any) =>
      m && ["system", "user", "assistant"].includes(m.role) &&
      typeof m.content === "string" && m.content.length > 0 && m.content.length <= 12000
    );
    if (!valid) return json({ error: "Each message needs a valid role and content (max 12,000 characters)" }, 400);

    const requested = typeof body.provider === "string" ? body.provider.toLowerCase() : "auto";
    const providers = configuredProviders();
    const candidates = requested === "auto"
      ? providers
      : providers.filter(p => p.id === requested);
    if (!candidates.length) return json({ error: "Unsupported provider" }, 400);

    const available = candidates.filter(p => p.key && p.model);
    if (!available.length) {
      return json({
        error: "No AI provider is configured yet. Add a provider API key and model name as Supabase Edge Function secrets.",
        code: "PROVIDER_NOT_CONFIGURED",
        supportedProviders: ["cloudflare", "openai", "anthropic", "gemini", "qwen", "deepseek"],
      }, 503);
    }

    const chatMessages = messages as ChatMessage[];
    const conversationId = typeof body.conversationId === "string" ? body.conversationId : null;
    if (conversationId && !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(conversationId)) {
      return json({ error: "Invalid conversationId" }, 400);
    }
    const failures: string[] = [];
    for (const provider of available) {
      try {
        const answer = provider.id === "anthropic"
          ? await callAnthropic(provider.key!, provider.model!, chatMessages)
          : provider.id === "gemini"
          ? await callGemini(provider.key!, provider.model!, chatMessages)
          : await callOpenAICompatible(provider.base, provider.key!, provider.model!, chatMessages);
        let savedConversationId = conversationId;
        if (savedConversationId) {
          const { data: ownedConversation, error: conversationReadError } = await supabase
            .from("ai_chat_conversations")
            .select("id")
            .eq("id", savedConversationId)
            .eq("owner_id", authData.user.id)
            .maybeSingle();
          if (conversationReadError) throw new Error("Conversation memory lookup failed: " + conversationReadError.message);
          if (!ownedConversation) savedConversationId = null;
        }
        if (!savedConversationId) {
          const firstUserMessage = [...chatMessages].reverse().find(m => m.role === "user")?.content ?? "New chat";
          const { data: createdConversation, error: createConversationError } = await supabase
            .from("ai_chat_conversations")
            .insert({ owner_id: authData.user.id, title: firstUserMessage.slice(0, 80) })
            .select("id")
            .single();
          if (createConversationError) throw new Error("Conversation memory create failed: " + createConversationError.message);
          savedConversationId = createdConversation.id;
        }
        const latestUserMessage = [...chatMessages].reverse().find(m => m.role === "user");
        if (latestUserMessage) {
          const { error: saveUserError } = await supabase.from("ai_chat_messages").insert({
            conversation_id: savedConversationId, owner_id: authData.user.id, role: "user", content: latestUserMessage.content
          });
          if (saveUserError) throw new Error("Conversation memory user save failed: " + saveUserError.message);
        }
        const { error: saveAssistantError } = await supabase.from("ai_chat_messages").insert({
          conversation_id: savedConversationId, owner_id: authData.user.id, role: "assistant",
          content: answer, provider: provider.id, model: provider.model
        });
        if (saveAssistantError) throw new Error("Conversation memory assistant save failed: " + saveAssistantError.message);
        await supabase.from("ai_chat_conversations").update({ updated_at: new Date().toISOString() })
          .eq("id", savedConversationId).eq("owner_id", authData.user.id);
        return json({
          answer,
          provider: provider.id,
          model: provider.model,
          fallbackUsed: failures.length > 0,
          conversationId: savedConversationId,
        });
      } catch (providerError) {
        failures.push(provider.id + ": " + (providerError instanceof Error ? providerError.message : "Provider request failed"));
        console.error("AI provider failed; trying next configured provider", provider.id, failures[failures.length - 1]);
      }
    }
    return json({
      error: "All configured AI providers failed. Please try again later.",
      code: "ALL_PROVIDERS_FAILED",
      attemptedProviders: available.map(p => p.id),
      details: failures,
    }, 502);
  } catch (error) {
    console.error("nextgen-ai-chat error", error);
    return json({ error: "AI request failed. Please try again.", detail: error instanceof Error ? error.message : "Unknown error" }, 502);
  }
});
