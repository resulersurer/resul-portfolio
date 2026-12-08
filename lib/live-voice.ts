type VoiceState = 'connecting' | 'listening' | 'speaking'

interface LiveMessage {
  setupComplete?: Record<string, never>
  goAway?: { timeLeft?: string }
  serverContent?: {
    interrupted?: boolean
    modelTurn?: { parts?: { inlineData?: { data?: string; mimeType?: string } }[] }
  }
}

const endpoint = 'wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContentConstrained'

export function createLiveVoiceSession(onState: (state: VoiceState) => void, onError: (message: string) => void) {
  if (!navigator.mediaDevices?.getUserMedia || !window.AudioContext || !window.AudioWorkletNode) {
    throw new Error('Canlı görüşme için mikrofon erişimini destekleyen bir tarayıcı ve HTTPS gerekir.')
  }

  const context = new AudioContext()
  const request = new AbortController()
  const sources = new Set<AudioBufferSourceNode>()
  let stream: MediaStream | undefined
  let input: MediaStreamAudioSourceNode | undefined
  let capture: AudioWorkletNode | undefined
  let socket: WebSocket | undefined
  let timer: number | undefined
  let closed = false
  let ready = false
  let muted = false
  let playAt = 0

  function clearAudio() {
    for (const source of sources) {
      source.onended = null
      source.stop()
      source.disconnect()
    }
    sources.clear()
    playAt = 0
  }

  function close() {
    if (closed) return
    closed = true
    ready = false
    window.clearTimeout(timer)
    request.abort()
    socket?.close()
    stream?.getTracks().forEach(track => track.stop())
    input?.disconnect()
    if (capture) {
      capture.port.onmessage = null
      capture.port.close()
      capture.disconnect()
    }
    clearAudio()
    void context.close().catch(() => {})
  }

  function fail(message: string) {
    if (closed) return
    close()
    onError(message)
  }

  function play(data: string, mimeType: string) {
    const binary = atob(data)
    const length = Math.floor(binary.length / 2)
    if (!length) return
    const rate = Number(/(?:^|;)\s*rate=(\d+)/.exec(mimeType)?.[1] ?? 24000)
    const buffer = context.createBuffer(1, length, rate)
    const channel = buffer.getChannelData(0)
    for (let i = 0; i < length; i++) {
      const value = binary.charCodeAt(i * 2) | binary.charCodeAt(i * 2 + 1) << 8
      channel[i] = (value >= 32768 ? value - 65536 : value) / 32768
    }

    const source = context.createBufferSource()
    source.buffer = buffer
    source.connect(context.destination)
    source.onended = () => {
      sources.delete(source)
      source.disconnect()
      if (!closed && sources.size === 0) onState('listening')
    }
    sources.add(source)
    if (playAt < context.currentTime) playAt = context.currentTime + 0.035
    source.start(playAt)
    playAt += buffer.duration
    onState('speaking')
  }

  async function start() {
    onState('connecting')
    try {
      await context.resume()
      if (closed) return
      const media = await navigator.mediaDevices.getUserMedia({
        audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      })
      if (closed) {
        media.getTracks().forEach(track => track.stop())
        return
      }
      stream = media

      await context.audioWorklet.addModule('/atlas-pcm-worklet.js')
      if (closed) return
      const response = await fetch('/api/admin/assistant/live', { method: 'POST', signal: request.signal })
      const result = await response.json().catch(() => null)
      if (closed) return
      if (!response.ok || typeof result?.token !== 'string' || !result.setup) {
        throw new Error(result?.error || 'Canlı görüşme başlatılamadı.')
      }

      const connection = new WebSocket(`${endpoint}?access_token=${encodeURIComponent(result.token)}`)
      socket = connection
      connection.binaryType = 'arraybuffer'
      timer = window.setTimeout(() => fail('Atlas’a bağlanma süresi doldu. Tekrar deneyin.'), 12_000)
      connection.onopen = () => {
        if (!closed) connection.send(JSON.stringify({ setup: result.setup }))
      }
      connection.onerror = () => fail('Canlı ses bağlantısı kurulamadı. Tekrar deneyin.')
      connection.onclose = () => fail(ready ? 'Canlı görüşme sona erdi. Yeniden bağlanabilirsiniz.' : 'Canlı görüşme açılamadı. Model erişimini kontrol edin.')
      connection.onmessage = event => {
        if (closed) return
        try {
          const packet: LiveMessage = JSON.parse(typeof event.data === 'string' ? event.data : new TextDecoder().decode(event.data))
          if (packet.setupComplete && !ready) {
            window.clearTimeout(timer)
            ready = true
            input = context.createMediaStreamSource(media)
            capture = new AudioWorkletNode(context, 'atlas-pcm-capture', {
              numberOfInputs: 1,
              numberOfOutputs: 1,
              channelCount: 1,
              channelCountMode: 'explicit',
            })
            capture.port.onmessage = ({ data }: MessageEvent<ArrayBuffer>) => {
              if (closed || muted || connection.readyState !== WebSocket.OPEN || connection.bufferedAmount > 128_000) return
              const audio = btoa(String.fromCharCode(...new Uint8Array(data)))
              connection.send(JSON.stringify({ realtimeInput: { audio: { data: audio, mimeType: 'audio/pcm;rate=16000' } } }))
            }
            input.connect(capture)
            // The worklet writes silence to its output, so the mic is never played locally.
            capture.connect(context.destination)
            onState('listening')
          }

          const content = packet.serverContent
          if (content?.interrupted) {
            clearAudio()
            onState('listening')
            return
          }
          for (const part of content?.modelTurn?.parts ?? []) {
            const { data, mimeType } = part.inlineData ?? {}
            if (data && mimeType?.startsWith('audio/pcm')) play(data, mimeType)
          }
        } catch {
          fail('Canlı ses akışı işlenemedi. Görüşmeyi yeniden başlatın.')
        }
      }
    } catch (error) {
      if (closed) return
      fail(error instanceof DOMException && error.name === 'NotAllowedError'
        ? 'Mikrofon izni verilemedi. Tarayıcı izinlerini kontrol edin.'
        : error instanceof Error ? error.message : 'Canlı görüşme başlatılamadı.')
    }
  }

  function setMuted(value: boolean) {
    muted = value
    stream?.getAudioTracks().forEach(track => { track.enabled = !value })
    if (value && ready && socket?.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify({ realtimeInput: { audioStreamEnd: true } }))
    }
  }

  return { start, close, setMuted }
}
