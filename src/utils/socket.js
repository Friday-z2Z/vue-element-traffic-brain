import { Notification, MessageBox } from 'element-ui'

class WebSocketManager {
    constructor() {
        this.url = null
        this.websocket = null
        this.isConnected = false
        this.listeners = {
            onopen: [],
            onmessage: [],
            onclose: [],
            onerror: []
        }
        this.reconnectionOptions = {
            enabled: true,
            maxAttempts: 5,
            delay: 3000
        }
        this.reconnectionAttempts = 0
        this.connecting = false
        this.preventReconnect = false
        // 添加Ping-Pong定时器
        this.pingInterval = null
        this.websocketId = ''
        this.notificationInstance = null
        this.options = {
            title: 'websocket',
            notificationTitle: '警告',
            notificationDuration: 0,
            notificationPosition: 'top-right',
            notificationOffset: 0,
            notificationMessage: ''
        }
    }

    initializeWebSocket(url, options) {
        if (!url) return
        this.options = { ...this.options, ...options }
        sessionStorage.setItem('ws_url', url)
        if (
            !this.websocket ||
            this.websocket.readyState === WebSocket.CLOSED
        ) {
            const websocketId = new Date().getTime()
            this.websocketId = websocketId
            this.websocket = new WebSocket(url)
            this.url = url
            this.preventReconnect = false // 重置标志位
            this.websocket.onopen = (event) => {
                Notification.closeAll()
                if (websocketId !== this.websocketId) {
                    return
                }
                this.isConnected = true
                this.connecting = false
                this.reconnectionAttempts = 0
                this.fireListeners('onopen', event)
                this.websocket.send(`ping`)
                this.startPingPong()
            }

            this.websocket.onmessage = (event) => {
                if (websocketId !== this.websocketId) {
                    return
                }
                try {
                    this.fireListeners('onmessage', event)
                } catch (e) {
                    // console.error('onmessage-err', e);
                }
            }

            this.websocket.onclose = (event) => {
                if (websocketId !== this.websocketId) {
                    return
                }
                this.stopPingPong()
                if (event.code !== 4000) {
                    setTimeout(() => {
                        this.reconnect()
                    }, 2000)
                }
            }

            this.websocket.onerror = (error) => {
                if (websocketId !== this.websocketId) {
                    return
                }
                this.fireListeners('onerror', error)
            }
        } else {
            console.log('Soeket exists, no need to create it, 链接状态：', this.websocket.readyState === WebSocket.OPEN)
        }
    }

    close() {
        this.reconnectionAttempts = 0
        this.connecting = false
        this.url = null
        this.preventReconnect = false
        this.isConnected = false
        Notification.closeAll()
        if (this.websocket) {
            this.websocket.close(4000)
        }
    }

    reconnect() {
        if (!this.url && sessionStorage.getItem('ws_url')) {
            return
        }
        if (!this.preventReconnect && !this.connecting) {
            this.connecting = true
            this.reconnectionAttempts++
            // 超出重连次数
            if (this.reconnectionOptions.maxAttempts < this.reconnectionAttempts) {
                this.notificationInstance.close()
                MessageBox({
                    title: '注意',
                    type: 'warning',
                    message: `${this.options.title}推送连接已断开,是否重新连接？`,
                    callback: (action, instance) => {
                        if (action === 'confirm') {
                            this.reconnectionAttempts = 0
                            this.connecting = false
                            this.preventReconnect = false
                            this.isConnected = false
                            Notification.closeAll()
                            this.reconnect()
                        } else {
                            this.close()
                        }
                    }
                })
                return
            }

            this.notificationInstance && this.notificationInstance.close()
            this.notificationInstance = Notification({
                title: this.options.notificationTitle,
                message: this.options.notificationMessage || `${this.options.title}正在尝试第${this.reconnectionAttempts}次连接...`,
                type: 'warning',
                duration: this.options.notificationDuration,
                position: this.options.notificationPosition,
                offset: this.options.notificationOffset
            })
            setTimeout(() => {
                this.connecting = false
                this.initializeWebSocket(
                    this.url
                )
            }, this.reconnectionOptions.delay)
        }
    }

    send(message) {
        if (this.websocket && this.websocket.readyState === WebSocket.OPEN) {
            this.websocket.send(message)
        }
    }

    addEventListener(eventType, callback) {
        if (this.listeners[eventType]) {
            this.listeners[eventType].push(callback)
        }
    }

    removeEventListener(eventType, callback) {
        if (this.listeners[eventType]) {
            const index = this.listeners[eventType].indexOf(callback)
            if (index !== -1) {
                this.listeners[eventType].splice(index, 1)
            }
        }
    }

    fireListeners(eventType, event) {
        this.listeners[eventType].forEach((callback) => {
            callback(event)
        })
    }
    startPingPong() {
        if (this.pingInterval) {
            clearInterval(this.pingInterval)
        }
        // 设置Ping间隔（ms）
        const pingInterval = 20 * 1000

        this.pingInterval = setInterval(() => {
            if (
                this.websocket &&
                this.websocket.readyState === WebSocket.OPEN
            ) {
                // 发送Ping消息
                this.websocket.send(`ping`)
            }
        }, pingInterval)
    }

    stopPingPong() {
        // 停止Ping-Pong定时器
        if (this.pingInterval) {
            clearInterval(this.pingInterval)
            this.pingInterval = null
        }
    }
}

export {
    WebSocketManager
}

