import config from '@/config/app.config'
import type { WsEvent } from '@/types'

type EventHandler = (payload: Record<string, unknown>) => void

class WebSocketService {
  private ws: WebSocket | null = null
  private handlers = new Map<string, EventHandler[]>()
  private pingTimer: ReturnType<typeof setInterval> | null = null
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null
  private token = ''
  private room  = ''
  private shouldReconnect = false

  connect(token: string, room: string) {
    this.token = token
    this.room  = room
    this.shouldReconnect = true
    this._connect()
  }

  private _connect() {
    const url = `${config.api.wsUrl}/ws/connect?room=${encodeURIComponent(this.room)}&token=${encodeURIComponent(this.token)}`
    this.ws = new WebSocket(url)

    this.ws.onopen = () => {
      this._startPing()
      this._emit('ws.connected', {})
    }

    this.ws.onmessage = (e) => {
      try {
        const data: WsEvent = JSON.parse(e.data)
        this._emit(data.event, data.payload)
      } catch { /* ignorar mensajes malformados */ }
    }

    this.ws.onclose = () => {
      this._stopPing()
      this._emit('ws.disconnected', {})
      if (this.shouldReconnect) this._scheduleReconnect()
    }

    this.ws.onerror = () => {
      this._emit('ws.error', {})
    }
  }

  private _startPing() {
    this._stopPing()
    this.pingTimer = setInterval(() => {
      this.send('ping', {})
    }, config.ws.pingIntervalMs)
  }

  private _stopPing() {
    if (this.pingTimer) { clearInterval(this.pingTimer); this.pingTimer = null }
  }

  private _scheduleReconnect() {
    if (this.reconnectTimer) return
    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null
      this._connect()
    }, config.ws.reconnectDelayMs)
  }

  send(event: string, payload: Record<string, unknown>) {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ event, payload }))
    }
  }

  on(event: string, handler: EventHandler) {
    if (!this.handlers.has(event)) this.handlers.set(event, [])
    this.handlers.get(event)!.push(handler)
  }

  off(event: string, handler: EventHandler) {
    const list = this.handlers.get(event) ?? []
    this.handlers.set(event, list.filter(h => h !== handler))
  }

  private _emit(event: string, payload: Record<string, unknown>) {
    const handlers = this.handlers.get(event) ?? []
    handlers.forEach(h => h(payload))
  }

  disconnect() {
    this.shouldReconnect = false
    this._stopPing()
    if (this.reconnectTimer) { clearTimeout(this.reconnectTimer); this.reconnectTimer = null }
    this.ws?.close()
    this.ws = null
  }

  changeRoom(token: string, room: string) {
    this.disconnect()
    this.connect(token, room)
  }

  get isConnected(): boolean {
    return this.ws?.readyState === WebSocket.OPEN
  }
}

export const wsService = new WebSocketService()