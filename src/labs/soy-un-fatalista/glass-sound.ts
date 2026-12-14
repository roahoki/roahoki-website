// El sonido del golpe, sintetizado con Web Audio (sin archivos): un golpe
// grave, el chasquido del vidrio (ruido agudo que se corta rápido) y unos
// tintineos de pedazos chicos que siguen sonando un instante.

type AudioContextClass = typeof AudioContext;

export class GlassSound {
  private context: AudioContext | null = null;
  muted = false;

  /** Hay que llamarlo dentro de un toque la primera vez: Safari lo exige. */
  play(strength = 1) {
    if (this.muted || typeof window === "undefined") return;
    const Context: AudioContextClass | undefined =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: AudioContextClass })
        .webkitAudioContext;
    if (!Context) return;
    this.context ??= new Context();
    const ctx = this.context;
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
    const now = ctx.currentTime;

    const out = ctx.createGain();
    out.gain.value = 0.45 * strength;
    out.connect(ctx.destination);

    // El golpe: una sinusoide que cae de 140 a 45 Hz.
    const thump = ctx.createOscillator();
    const thumpGain = ctx.createGain();
    thump.frequency.setValueAtTime(140, now);
    thump.frequency.exponentialRampToValueAtTime(45, now + 0.12);
    thumpGain.gain.setValueAtTime(0.7, now);
    thumpGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    thump.connect(thumpGain).connect(out);
    thump.start(now);
    thump.stop(now + 0.17);

    // El chasquido: ruido blanco que decae rápido, solo los agudos.
    const length = Math.floor(ctx.sampleRate * 0.14);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / length) ** 5;
    }
    const crack = ctx.createBufferSource();
    crack.buffer = buffer;
    const highpass = ctx.createBiquadFilter();
    highpass.type = "highpass";
    highpass.frequency.value = 2200;
    crack.connect(highpass).connect(out);
    crack.start(now);

    // Los pedazos: tonos agudos cortos, desparramados en un cuarto de segundo.
    const tinkles = 4 + Math.floor(Math.random() * 4);
    for (let i = 0; i < tinkles; i++) {
      const at = now + 0.02 + Math.random() * 0.28;
      const decay = 0.06 + Math.random() * 0.22;
      const tone = ctx.createOscillator();
      const toneGain = ctx.createGain();
      tone.frequency.value = 2600 + Math.random() * 5200;
      toneGain.gain.setValueAtTime(0.0001, now);
      toneGain.gain.setValueAtTime(0.08 + Math.random() * 0.1, at);
      toneGain.gain.exponentialRampToValueAtTime(0.0001, at + decay);
      tone.connect(toneGain).connect(out);
      tone.start(at);
      tone.stop(at + decay + 0.02);
    }
  }
}
