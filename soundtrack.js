// The cue belongs to the exact export. A new mix can have the same name and length.
(() => {
  'use strict';

  const measuredHits = new Map([
    ['4bf18fdfef2d3ae62b5078bcae7a3b00280a161384b3dbbbd6b63cee782cc076', 295.614], // original
    ['518193fb01a7c5444f96c7d9412dcc0213436eef1d224d7b62c37eeb10f80cef', 311.171], // 0.95×
    ['cff3158942642bb2f9f0b6131bee94a28a3cce8c7bb096382ad877a0ccfaba2c', 300], // 11:55 start WAV
    ['6bcf8c426cd2d275c4e5ee8ba94f0b1ea446f1b37e19ddab994bd8d2fb5b2d75', 300], // Midnight Toast WAV
    ['d17707517172be41e3773720b0d39786dcfb268a2c024e2f8811220c760ebbde', 300], // Midnight Toast MP3
    ['7147cc7a501b5c8eca6ea19bd75487ddb9517c6903b0363c045fa09115c0dec9', 300] // bundled Opus
  ]);

  function unpack(data) {
    if (Uint8Array.fromBase64) return Uint8Array.fromBase64(data).buffer;
    const raw = atob(data);
    const bytes = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
    return bytes.buffer;
  }

  const fallback = {
    name: 'Triumphant Climax · Midnight Toast rehearsal',
    arrayBuffer: () => unpack(window.triumphantClimax)
  };

  async function identifyHit(bytes) {
    if (!globalThis.crypto?.subtle) return null;
    const digest = await crypto.subtle.digest('SHA-256', bytes);
    const id = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
    return measuredHits.get(id) ?? null;
  }

  // Relate the device's output sample to the same instant as the show clock.
  function outputTime(ctx) {
    const stamp = ctx.getOutputTimestamp?.();
    if (stamp?.performanceTime > 0 && stamp.contextTime > 0) {
      return stamp.contextTime + (performance.now() - stamp.performanceTime) / 1000;
    }
    return ctx.currentTime - (ctx.baseLatency || 0) - (ctx.outputLatency || 0);
  }

  class Soundtrack {
    static fallback = fallback;

    constructor(onChange) {
      this.onChange = onChange;
      this.ctx = null;
      this.volume = .7;
      this.muted = false;
      this.musicOn = true;
      this.started = false;
      this.selection = 0;
      this.buffer = null;
      this.hit = null;
      this.voice = null;
      this.clinkBuffer = null;
      this.clink = null;
    }

    init() {
      try {
        if (!this.ctx) {
          this.ctx = new AudioContext();
          this.master = this.ctx.createGain();
          this.master.gain.value = this.muted ? 0 : this.volume;
          this.master.connect(this.ctx.destination);
          if (window.glassClink) {
            this.ctx.decodeAudioData(unpack(window.glassClink))
              .then(buffer => { this.clinkBuffer = buffer; })
              .catch(error => console.warn('Cannot decode glass clink', error));
          }
          this.ctx.onstatechange = () => {
            if (this.ctx.state !== 'running') this.stop();
            this.onChange();
          };
        }
        if (this.ctx.state !== 'running') this.ctx.resume().catch(() => this.onChange());
      } catch (error) {
        console.warn('Cannot enable audio', error);
      }
      this.onChange();
    }

    async load(file) {
      const selection = ++this.selection;
      this.stop();
      this.hit = null;
      this.buffer = null;
      this.init();
      // File input works offline, including when Chrome opens the show via file://.
      try {
        const bytes = await file.arrayBuffer();
        if (selection !== this.selection) return;
        const hit = await identifyHit(bytes);
        if (selection !== this.selection) return;
        const buffer = await this.ctx.decodeAudioData(bytes);
        if (selection !== this.selection) return;
        this.buffer = buffer;
        this.hit = hit;
      } catch (error) {
        if (selection !== this.selection) return;
        console.warn('Cannot decode soundtrack', error);
      }
      this.onChange();
      return true;
    }

    setHit(hit) {
      if (!this.buffer || !Number.isFinite(hit) || hit < 0 || hit >= this.buffer.duration) return false;
      if (hit !== this.hit) this.stop();
      this.hit = hit;
      this.onChange();
      return true;
    }

    setMusic(enabled) {
      this.musicOn = enabled;
      if (!enabled) this.stop();
      this.onChange();
    }

    setVolume(value) {
      this.volume = Math.max(0, Math.min(1, value));
      if (this.volume > 0) this.muted = false;
      this.syncVolume();
    }

    setMuted(muted) {
      this.muted = muted;
      if (!muted && this.volume === 0) this.volume = .7;
      this.syncVolume();
    }

    syncVolume() {
      if (this.master) {
        this.master.gain.setTargetAtTime(this.muted ? 0 : this.volume, this.ctx.currentTime, .01);
      }
      this.onChange();
    }

    // Schedule the impact on the same output clock as the music. Seeking past
    // contact never plays a late tap, and a paused or scrubbed cue is cancelled.
    cueClink(remaining, midnight) {
      const until = remaining - showSchedule.toast.contact;
      if (!this.clinkBuffer || this.clink || until < 0 || until > 1 || this.muted || !this.volume) return;
      const source = this.ctx.createBufferSource();
      source.buffer = this.clinkBuffer;
      source.connect(this.master);
      source.onended = () => {
        source.disconnect();
        if (this.clink === source) this.clink = null;
      };
      this.clink = source;
      source.start(midnight - showSchedule.toast.contact);
    }

    stop() {
      if (this.clink) {
        this.clink.stop();
        this.clink.disconnect();
        this.clink = null;
      }
      if (!this.voice) return;
      const { source } = this.voice;
      this.voice = null;
      source.stop();
      source.disconnect();
    }

    sync(remaining) {
      if (!this.started || !this.musicOn || this.hit === null || this.ctx?.state !== 'running') return;
      const position = this.hit - remaining;
      const start = outputTime(this.ctx) - position;
      // Crossing midnight changes the artwork only. Re-cue solely on a clock jump.
      if (this.voice && Math.abs(this.voice.start - start) >= .2) this.stop();
      this.cueClink(remaining, (this.voice?.start ?? start) + this.hit);
      if (this.voice || position < -5 || position >= this.buffer.duration) return;

      // Give the audio thread a little lead time. A late join skips exactly the
      // part that has already elapsed by the time the first sample will be heard.
      const when = Math.max(this.ctx.currentTime + .02, start);
      const offset = when - start;
      if (offset >= this.buffer.duration) return;
      const source = this.ctx.createBufferSource();
      source.buffer = this.buffer;
      source.connect(this.master);
      source.onended = () => {
        source.disconnect();
        if (this.voice?.source === source) this.voice = null;
      };
      this.voice = { source, start };
      source.start(when, offset);
    }
  }

  window.Soundtrack = Soundtrack;
})();
