// The Live API takes 16 kHz mono PCM16. Transfer 40 ms frames to the main thread.
class AtlasPcmCapture extends AudioWorkletProcessor {
  phase = 0
  sum = 0
  count = 0
  offset = 0
  frame = new DataView(new ArrayBuffer(640 * 2))

  process(inputs) {
    const input = inputs[0]?.[0]
    if (!input) return true

    for (const sample of input) {
      this.sum += sample
      this.count++
      this.phase += 16000
      while (this.phase >= sampleRate) {
        const value = Math.max(-1, Math.min(1, this.count ? this.sum / this.count : sample))
        this.frame.setInt16(this.offset, value * (value < 0 ? 32768 : 32767), true)
        this.offset += 2
        this.sum = 0
        this.count = 0
        this.phase -= sampleRate
        if (this.offset === this.frame.byteLength) {
          this.port.postMessage(this.frame.buffer, [this.frame.buffer])
          this.frame = new DataView(new ArrayBuffer(640 * 2))
          this.offset = 0
        }
      }
    }

    return true
  }
}

registerProcessor('atlas-pcm-capture', AtlasPcmCapture)
