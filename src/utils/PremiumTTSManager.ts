const CACHE_KEY_PREFIX = "en:";

type PlayOptions = {
  /** Extra gain multiplier after LowShelf (default 1.35). */
  gain?: number;
};

class PremiumTTSManagerImpl {
  private audioCtx: AudioContext | null = null;
  private cache = new Map<string, AudioBuffer>();
  private currentSource: AudioBufferSourceNode | null = null;
  private inflight = new Map<string, Promise<AudioBuffer | null>>();
  private playGeneration = 0;

  private getContext(): AudioContext {
    if (!this.audioCtx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      this.audioCtx = new AC();
    }
    return this.audioCtx;
  }

  private stopBrowserSpeech(): void {
    if (typeof window === "undefined" || !window.speechSynthesis) return;
    try {
      window.speechSynthesis.cancel();
    } catch {
      /* ignore */
    }
  }

  private stopCurrent(): void {
    if (!this.currentSource) return;
    try {
      this.currentSource.onended = null;
      this.currentSource.stop();
    } catch {
      /* already stopped */
    }
    this.currentSource.disconnect();
    this.currentSource = null;
  }

  private async fetchAndDecode(word: string): Promise<AudioBuffer | null> {
    const key = `${CACHE_KEY_PREFIX}${word.toLowerCase()}`;
    const cached = this.cache.get(key);
    if (cached) return cached;

    const pending = this.inflight.get(key);
    if (pending) return pending;

    const job = (async () => {
      const res = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: word }),
      });

      const contentType = res.headers.get("content-type") ?? "";
      if (!res.ok || !contentType.includes("audio/")) {
        this.inflight.delete(key);
        return null;
      }

      const arrayBuffer = await res.arrayBuffer();
      const ctx = this.getContext();
      const audioBuffer = await ctx.decodeAudioData(arrayBuffer.slice(0));
      this.cache.set(key, audioBuffer);
      this.inflight.delete(key);
      return audioBuffer;
    })().catch(() => {
      this.inflight.delete(key);
      return null;
    });

    this.inflight.set(key, job);
    return job;
  }

  private playBuffer(buffer: AudioBuffer, gainBoost = 1.35): void {
    const ctx = this.getContext();
    void ctx.resume();

    this.stopBrowserSpeech();
    this.stopCurrent();

    const source = ctx.createBufferSource();
    source.buffer = buffer;

    // LowShelf: thicken / deepen the male voice
    const bass = ctx.createBiquadFilter();
    bass.type = "lowshelf";
    bass.frequency.value = 180;
    bass.gain.value = 7.5;

    const gain = ctx.createGain();
    // Cap to avoid hard clipping while staying loud
    gain.gain.value = Math.min(2.2, Math.max(1, gainBoost));

    source.connect(bass);
    bass.connect(gain);
    gain.connect(ctx.destination);

    this.currentSource = source;
    source.onended = () => {
      if (this.currentSource === source) this.currentSource = null;
    };
    source.start(0);
  }

  playArabic(text: string): void {
    void this.playWord(text);
  }

  /** Speak a full English sentence, never a single sliced word. */
  playSentence(sentence: string): Promise<void> {
    const text = sentence.replace(/\s+/g, " ").trim();
    return this.playWord(text);
  }

  async playWord(word: string, options: PlayOptions = {}): Promise<void> {
    if (typeof window === "undefined") return;
    const text = word.replace(/\s+/g, " ").trim();
    if (!text) return;

    const generation = ++this.playGeneration;
    this.stopCurrent();
    this.stopBrowserSpeech();

    // Unlock audio on mobile (gesture-gated AudioContext).
    try {
      void this.getContext().resume();
    } catch {
      /* ignore */
    }

    const buffer = await this.fetchAndDecode(text);
    if (generation !== this.playGeneration) return;
    if (buffer) this.playBuffer(buffer, options.gain ?? 1.35);
  }

  cancel(): void {
    this.playGeneration += 1;
    this.stopCurrent();
    this.stopBrowserSpeech();
  }

  /** True while premium audio or the device voice is still playing. */
  isBusy(): boolean {
    if (typeof window === "undefined") return false;
    const speaking = Boolean(window.speechSynthesis?.speaking || window.speechSynthesis?.pending);
    return speaking || this.currentSource !== null;
  }

  clearCache(): void {
    this.cache.clear();
  }
}

export const PremiumTTSManager = new PremiumTTSManagerImpl();
