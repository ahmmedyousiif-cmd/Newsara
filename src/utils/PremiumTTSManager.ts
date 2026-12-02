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

  async playWord(word: string, _options: PlayOptions = {}): Promise<void> {
    if (typeof window === "undefined") return;
    const text = word.replace(/\s+/g, " ").trim();
    if (!text || /[\u0600-\u06FF]/.test(text)) return;

    const generation = ++this.playGeneration;
    this.stopCurrent();
    this.speakWithSystem(text, generation);
  }

  private englishVoice(): SpeechSynthesisVoice | null {
    const voices = window.speechSynthesis?.getVoices() ?? [];
    const preferred = [
      "Microsoft Aria Online (Natural) - English (United States)",
      "Microsoft Zira - English (United States)",
      "Microsoft David - English (United States)",
      "Google US English",
      "Samantha",
    ];
    for (const name of preferred) {
      const match = voices.find((voice) => voice.name === name);
      if (match) return match;
    }
    return (
      voices.find((voice) => voice.lang.toLowerCase().startsWith("en-us")) ??
      voices.find((voice) => voice.lang.toLowerCase().startsWith("en")) ??
      null
    );
  }

  private makeUtterance(text: string): SpeechSynthesisUtterance {
    const utterance = new SpeechSynthesisUtterance(text);
    const voice = this.englishVoice();
    utterance.lang = voice?.lang || "en-US";
    if (voice) utterance.voice = voice;
    utterance.rate = 0.9;
    utterance.volume = 1;
    utterance.pitch = 1;
    return utterance;
  }

  /** Free voice built into the phone or computer. Spoken in the tap, so mobile allows it. */
  private speakWithSystem(text: string, generation: number): void {
    const synth = window.speechSynthesis;
    if (!synth) return;
    const wasBusy = synth.speaking || synth.pending;
    if (wasBusy) {
      try {
        synth.cancel();
      } catch {
        /* ignore */
      }
    }
    try {
      synth.resume();
      synth.speak(this.makeUtterance(text));
    } catch {
      /* ignore */
    }
    if (!wasBusy) return;
    window.setTimeout(() => {
      if (generation !== this.playGeneration) return;
      if (synth.speaking || synth.pending) return;
      try {
        synth.resume();
        synth.speak(this.makeUtterance(text));
      } catch {
        /* ignore */
      }
    }, 80);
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
