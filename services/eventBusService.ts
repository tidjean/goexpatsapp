/**
 * Event Bus Service for handling application-wide events
 */

interface EventListener {
  (data?: any): void;
}

interface EventBus {
  listeners: { [key: string]: EventListener[] };
  on(event: string, listener: EventListener): void;
  off(event: string, listener: EventListener): void;
  emit(event: string, data?: any): void;
  once(event: string, listener: EventListener): void;
  removeAllListeners(event?: string): void;
}

class EventBusService implements EventBus {
  listeners: { [key: string]: EventListener[] } = {};

  /**
   * Subscribe to an event
   */
  on(event: string, listener: EventListener): void {
    if (!this.listeners[event]) {
      this.listeners[event] = [];
    }
    this.listeners[event].push(listener);
  }

  /**
   * Unsubscribe from an event
   */
  off(event: string, listener: EventListener): void {
    if (!this.listeners[event]) return;
    
    const index = this.listeners[event].indexOf(listener);
    if (index > -1) {
      this.listeners[event].splice(index, 1);
    }
  }

  /**
   * Emit an event
   */
  emit(event: string, data?: any): void {
    if (!this.listeners[event]) return;
    
    this.listeners[event].forEach(listener => {
      try {
        listener(data);
      } catch (error) {
        console.error('Error in event listener:', error);
      }
    });
  }

  /**
   * Subscribe to an event once
   */
  once(event: string, listener: EventListener): void {
    const onceListener = (data?: any) => {
      listener(data);
      this.off(event, onceListener);
    };
    this.on(event, onceListener);
  }

  /**
   * Remove all listeners for an event, or all listeners if no event specified
   */
  removeAllListeners(event?: string): void {
    if (event) {
      delete this.listeners[event];
    } else {
      this.listeners = {};
    }
  }
}

// Export singleton instance
const eventBus = new EventBusService();

export default eventBus;
export { EventBusService, EventListener };
