"use strict";
/**
 * Event Bus Service for handling application-wide events
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.EventBusService = void 0;
class EventBusService {
    constructor() {
        this.listeners = {};
    }
    /**
     * Subscribe to an event
     */
    on(event, listener) {
        if (!this.listeners[event]) {
            this.listeners[event] = [];
        }
        this.listeners[event].push(listener);
    }
    /**
     * Unsubscribe from an event
     */
    off(event, listener) {
        if (!this.listeners[event])
            return;
        const index = this.listeners[event].indexOf(listener);
        if (index > -1) {
            this.listeners[event].splice(index, 1);
        }
    }
    /**
     * Emit an event
     */
    emit(event, data) {
        if (!this.listeners[event])
            return;
        this.listeners[event].forEach(listener => {
            try {
                listener(data);
            }
            catch (error) {
                console.error('Error in event listener:', error);
            }
        });
    }
    /**
     * Subscribe to an event once
     */
    once(event, listener) {
        const onceListener = (data) => {
            listener(data);
            this.off(event, onceListener);
        };
        this.on(event, onceListener);
    }
    /**
     * Remove all listeners for an event, or all listeners if no event specified
     */
    removeAllListeners(event) {
        if (event) {
            delete this.listeners[event];
        }
        else {
            this.listeners = {};
        }
    }
}
exports.EventBusService = EventBusService;
// Export singleton instance
const eventBus = new EventBusService();
exports.default = eventBus;
