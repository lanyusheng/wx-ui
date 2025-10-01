// websocket.ts
export class WebSocketClient {
  private ws: WebSocket | null = null
  private url: string
  private token: string
  private options: {
    heartbeatInterval: number  // 心跳间隔
    heartbeatContent: string   // 心跳内容
    reconnectInterval: number  // 重连间隔
    reconnectMaxTimes: number  // 最大重连次数
    headers?: Record<string, string> // 自定义 headers
  }
  private heartbeatTimer: NodeJS.Timeout | null = null
  private reconnectTimer: NodeJS.Timeout | null = null
  private reconnectTimes: number = 0
  private messageCallbacks: ((data: any) => void)[] = []
  private status: 'connecting' | 'connected' | 'closed' = 'closed'

  constructor(
    url: string,
    token: string,
    options = {
      heartbeatInterval: 30000,    // 30秒心跳
      heartbeatContent: 'ping',    // 心跳内容
      reconnectInterval: 5000,     // 5秒重连
      reconnectMaxTimes: 5,        // 最多重连5次
      headers: {}                  // 自定义 headers
    }
  ) {
    this.url = url
    this.token = token
    this.options = options
  }

  // 连接
  public connect(): void {
    if (this.status === 'connecting' || this.status === 'connected') {
      return
    }

    this.status = 'connecting'

    // 创建 WebSocket 连接，添加 headers
    this.ws = new WebSocket(this.url, [], {
      headers: {
        // Authorization: `Bearer ${this.token}`,
        Authorization: `${this.token}`,
        ...this.options.headers
      }
    })
   // wsClient.value.send('Authorization: Bearer ' + accessStore.accessToken);
    this.ws.onopen = () => {
      // 在握手阶段添加Authorization头
      this.ws.send(this.token);

      this.status = 'connected'
      this.reconnectTimes = 0
      this.startHeartbeat()
      console.log('WebSocket connected')
    }

    this.ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data)
        // 如果是心跳响应，不触发消息回调
        if (data === 'pong') return

        this.messageCallbacks.forEach(callback => callback(data))
      } catch (error) {
        console.error('Parse message error:', error)
      }
    }

    this.ws.onclose = () => {
      this.status = 'closed'
      this.cleanUp()
      this.reconnect()
      console.log('WebSocket closed')
    }

    this.ws.onerror = (error) => {
      this.status = 'closed'
      this.cleanUp()
      this.reconnect()
      console.error('WebSocket error:', error)
    }
  }

  // 发送消息
  public send(data: any): void {
    if (this.status !== 'connected') {
      console.error('WebSocket is not connected')
      return
    }

    try {
      this.ws?.send(typeof data === 'string' ? data : JSON.stringify(data))
    } catch (error) {
      console.error('Send message error:', error)
    }
  }

  // 添加消息监听
  public onMessage(callback: (data: any) => void): void {
    this.messageCallbacks.push(callback)
  }

  // 移除消息监听
  public offMessage(callback: (data: any) => void): void {
    this.messageCallbacks = this.messageCallbacks.filter(cb => cb !== callback)
  }

  // 开始心跳
  private startHeartbeat(): void {
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer)
    }

    this.heartbeatTimer = setInterval(() => {
      if (this.status === 'connected') {
        this.send(this.options.heartbeatContent)
      }
    }, this.options.heartbeatInterval)
  }

  // 重连
  private reconnect(): void {
    if (
      this.reconnectTimes >= this.options.reconnectMaxTimes ||
      this.status === 'connecting'
    ) {
      return
    }

    this.reconnectTimes++
    console.log(`Reconnecting... (${this.reconnectTimes}/${this.options.reconnectMaxTimes})`)

    this.reconnectTimer = setTimeout(() => {
      this.connect()
    }, this.options.reconnectInterval)
  }

  // 清理定时器
  private cleanUp(): void {
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer)
      this.heartbeatTimer = null
    }
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer)
      this.reconnectTimer = null
    }
  }

  // 关闭连接
  public close(): void {
    this.status = 'closed'
    this.cleanUp()
    this.ws?.close()
    this.ws = null
    this.messageCallbacks = []
    console.log('WebSocket closed manually')
  }

  // 获取连接状态
  public getStatus(): string {
    return this.status
  }
}

// 使用示例：
/*
const ws = new WebSocketClient(
  'ws://example.com/ws',
  'your-token-here',
  {
    heartbeatInterval: 30000,
    heartbeatContent: 'ping',
    reconnectInterval: 5000,
    reconnectMaxTimes: 5,
    headers: {
      'Custom-Header': 'value'
    }
  }
)

ws.connect()
ws.onMessage((data) => {
  console.log('Received:', data)
})
*/
