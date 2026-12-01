import { NextResponse } from "next/server";

/** Deep male ElevenLabs voice — Adam */
const DEEP_MALE_VOICE_ID = "pNInz6obpgDQGcFmaJgB";

const MODEL_ID = "eleven_multilingual_v2";

function getApiKey(): string | undefined {
  const key = (
    process.env.ELEVENLABS_API_KEY ||
    process.env.VITE_TTS_API_KEY ||
    process.env.TTS_API_KEY
  )?.trim();
  if (!key || key === "your_elevenlabs_api_key_here") return undefined;
  return key;
}

export async function POST(request: Request) {
  const apiKey = getApiKey();
  if (!apiKey) {
    return NextResponse.json(
      { available: false, reason: "missing_api_key" },
      { status: 200 },
    );
  }

  let text = "";
  try {
    const body = (await request.json()) as { text?: string };
    text = typeof body.text === "string" ? body.text.trim() : "";
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (!text || text.length > 240) {
    return NextResponse.json(
      { error: "text is required (max 240 chars)" },
      { status: 400 },
    );
  }

  try {
    const elevenRes = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${DEEP_MALE_VOICE_ID}`,
      {
        method: "POST",
        headers: {
          "xi-api-key": apiKey,
          "Content-Type": "application/json",
          Accept: "audio/mpeg",
        },
        body: JSON.stringify({
          text,
          model_id: MODEL_ID,
          voice_settings: {
            stability: 0.88,
            similarity_boost: 0.22,
            style: 0.05,
            use_speaker_boost: true,
          },
        }),
      },
    );

    if (!elevenRes.ok) {
      return NextResponse.json(
        {
          available: false,
          reason:
            elevenRes.status === 401 || elevenRes.status === 403
              ? "invalid_api_key"
              : "upstream_unavailable",
        },
        { status: 200 },
      );
    }

    const audio = await elevenRes.arrayBuffer();
    return new NextResponse(audio, {
      status: 200,
      headers: {
        "Content-Type": "audio/mpeg",
        "Cache-Control": "private, max-age=86400",
      },
    });
  } catch {
    return NextResponse.json(
      { available: false, reason: "network_error" },
      { status: 200 },
    );
  }
}
