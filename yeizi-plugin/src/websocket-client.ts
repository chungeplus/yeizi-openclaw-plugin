import WebSocket from 'ws';
import type { WebSocketMessage } from './types.js';

/**
 * WebSocket client options
 */
export interface WebSocketClientOptions {
    /**
     * WebSocket server URL
     */
    url: string;
    
    /**
     * Access token
     */
    token?: string;
    
    /**
     * Message received callback
     */
    onMessage: (message: WebSocketMessage) => void;
    
    /**
     * Error callback
     */
    onError?: (error: Error) => void;
    
    /**
     * Connection close callback
     */
    onClose?: () => void;
    
    /**
     * Connection open callback
     */
    onOpen?: () => void;
}

/**
 * WebSocket client class
 * 
 * Provides WebSocket connection management and auto-reconnect
 */
export class WebSocketClient {
    private ws: WebSocket | null = null;
    private options: WebSocketClientOptions;
    private reconnectTimer: NodeJS.Timeout | null = null;
    private reconnectAttempts = 0;
    private maxReconnectAttempts = 5;
    private isManualDisconnect = false;

    constructor(options: WebSocketClientOptions) {
        this.options = options;
    }

    /**
     * Connect to WebSocket server
     */
    connect(): void {
        if (this.ws && this.ws.readyState === WebSocket.OPEN) {
            console.log('[WebSocketClient] Already connected');
            return;
        }

        const url = this.options.token
            ? `${this.options.url}?token=${this.options.token}`
            : this.options.url;

        console.log('[WebSocketClient] Connecting:', url);

        try {
            this.ws = new WebSocket(url);

            this.ws.on('open', () => {
                console.log('[WebSocketClient] Connected');
                this.reconnectAttempts = 0;
                this.isManualDisconnect = false;
                this.options.onOpen?.();
            });

            this.ws.on('message', (data) => {
                try {
                    const message = JSON.parse(data.toString()) as WebSocketMessage;
                    console.log('[WebSocketClient] Received message:', message);
                    this.options.onMessage(message);
                } catch (error) {
                    console.error('[WebSocketClient] Failed to parse message:', error);
                }
            });

            this.ws.on('error', (error) => {
                console.error('[WebSocketClient] Error:', error);
                this.options.onError?.(error);
            });

            this.ws.on('close', () => {
                console.log('[WebSocketClient] Disconnected');
                this.options.onClose?.();
                
                if (!this.isManualDisconnect) {
                    this.attemptReconnect();
                }
            });
        } catch (error) {
            console.error('[WebSocketClient] Connection error:', error);
            this.options.onError?.(error as Error);
        }
    }

    /**
     * Disconnect from WebSocket server
     */
    disconnect(): void {
        this.isManualDisconnect = true;
        
        if (this.reconnectTimer) {
            clearTimeout(this.reconnectTimer);
            this.reconnectTimer = null;
        }
        
        this.reconnectAttempts = 0;

        if (this.ws) {
            this.ws.close();
            this.ws = null;
        }
    }

    /**
     * Send message
     * @returns Whether the message was sent successfully
     */
    send(message: WebSocketMessage): boolean {
        if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
            console.warn('[WebSocketClient] Not connected, cannot send message');
            return false;
        }

        try {
            this.ws.send(JSON.stringify(message));
            return true;
        } catch (error) {
            console.error('[WebSocketClient] Send error:', error);
            return false;
        }
    }

    /**
     * Attempt to reconnect
     */
    private attemptReconnect(): void {
        if (this.reconnectAttempts >= this.maxReconnectAttempts) {
            console.log('[WebSocketClient] Max reconnect attempts reached, stopping');
            return;
        }

        this.reconnectAttempts++;
        const delay = Math.min(1000 * Math.pow(2, this.reconnectAttempts), 30000);

        console.log(`[WebSocketClient] Reconnecting in ${delay}ms (attempt ${this.reconnectAttempts})`);

        this.reconnectTimer = setTimeout(() => {
            this.connect();
        }, delay);
    }

    /**
     * Check if connected
     */
    isConnected(): boolean {
        return this.ws !== null && this.ws.readyState === WebSocket.OPEN;
    }
}
