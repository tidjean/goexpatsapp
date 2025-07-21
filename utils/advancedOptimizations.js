"use strict";
/**
 * Advanced Virtual Scrolling and Lazy Loading Utility
 * Optimized for WeChat Mini Program performance
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.createOptimizedList = exports.createLazyLoader = exports.createVirtualScroll = exports.globalMemoryManager = exports.globalPerformanceMonitor = exports.OptimizedList = exports.IntersectionObserver = exports.MemoryManager = exports.PerformanceMonitor = exports.LazyLoadManager = exports.VirtualScrollManager = void 0;
class VirtualScrollManager {
    constructor(options) {
        this.items = [];
        this.visibleRange = { start: 0, end: 0 };
        this.scrollTop = 0;
        this.options = {
            overscan: 5,
            threshold: 100,
            ...options
        };
    }
    setItems(items) {
        this.items = items;
        this.updateVisibleRange();
    }
    onScroll(scrollTop) {
        this.scrollTop = scrollTop;
        this.updateVisibleRange();
    }
    updateVisibleRange() {
        const { itemHeight, containerHeight, overscan } = this.options;
        const startIndex = Math.floor(this.scrollTop / itemHeight);
        const endIndex = Math.min(startIndex + Math.ceil(containerHeight / itemHeight) + overscan, this.items.length - 1);
        this.visibleRange = {
            start: Math.max(0, startIndex - overscan),
            end: endIndex
        };
    }
    getVisibleItems() {
        return {
            items: this.items.slice(this.visibleRange.start, this.visibleRange.end + 1),
            startIndex: this.visibleRange.start,
            endIndex: this.visibleRange.end,
            totalHeight: this.items.length * this.options.itemHeight,
            offsetY: this.visibleRange.start * this.options.itemHeight
        };
    }
}
exports.VirtualScrollManager = VirtualScrollManager;
class LazyLoadManager {
    constructor(options = {}) {
        this.loadedItems = new Set();
        this.loadingItems = new Set();
        this.options = {
            threshold: 0.1,
            rootMargin: '50px',
            loadingPlaceholder: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgZmlsbD0iI2Y1ZjVmNSIvPjx0ZXh0IHg9IjUwIiB5PSI1MCIgZm9udC1mYW1pbHk9IkFyaWFsLCBzYW5zLXNlcmlmIiBmb250LXNpemU9IjEyIiBmaWxsPSIjOTk5IiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBkeT0iLjNlbSI+TG9hZGluZy4uLjwvdGV4dD48L3N2Zz4=',
            ...options
        };
    }
    shouldLoad(id, isVisible) {
        if (this.loadedItems.has(id) || this.loadingItems.has(id)) {
            return false;
        }
        return isVisible;
    }
    markAsLoading(id) {
        this.loadingItems.add(id);
    }
    markAsLoaded(id) {
        this.loadingItems.delete(id);
        this.loadedItems.add(id);
    }
    getPlaceholder() {
        return this.options.loadingPlaceholder;
    }
    reset() {
        this.loadedItems.clear();
        this.loadingItems.clear();
    }
}
exports.LazyLoadManager = LazyLoadManager;
/**
 * Performance monitoring utilities
 */
class PerformanceMonitor {
    constructor() {
        this.metrics = new Map();
        this.thresholds = {
            setData: 100,
            apiCall: 2000,
            render: 16.67
        };
    }
    startTimer(operation) {
        const start = Date.now();
        return () => {
            const duration = Date.now() - start;
            this.recordMetric(operation, duration);
            if (duration > this.thresholds[operation]) {
                console.warn(`Slow ${operation}: ${duration}ms`);
            }
        };
    }
    recordMetric(operation, duration) {
        if (!this.metrics.has(operation)) {
            this.metrics.set(operation, []);
        }
        const values = this.metrics.get(operation);
        values.push(duration);
        // Keep only last 100 measurements
        if (values.length > 100) {
            values.shift();
        }
    }
    getStats(operation) {
        const values = this.metrics.get(operation) || [];
        if (values.length === 0)
            return null;
        const sorted = [...values].sort((a, b) => a - b);
        return {
            avg: values.reduce((a, b) => a + b, 0) / values.length,
            min: Math.min(...values),
            max: Math.max(...values),
            p50: sorted[Math.floor(sorted.length * 0.5)],
            p95: sorted[Math.floor(sorted.length * 0.95)],
            count: values.length
        };
    }
    getAllStats() {
        const stats = {};
        for (const [operation] of this.metrics) {
            stats[operation] = this.getStats(operation);
        }
        return stats;
    }
}
exports.PerformanceMonitor = PerformanceMonitor;
/**
 * Memory management utilities
 */
class MemoryManager {
    constructor(maxSize = 100) {
        this.cache = new Map();
        this.maxSize = 100;
        this.cleanupInterval = null;
        this.maxSize = maxSize;
        this.startCleanup();
    }
    set(key, data, ttl = 300000) {
        // Remove expired items first
        this.cleanup();
        // Remove oldest items if cache is full
        if (this.cache.size >= this.maxSize) {
            const oldestKey = this.cache.keys().next().value;
            this.cache.delete(oldestKey);
        }
        this.cache.set(key, {
            data,
            timestamp: Date.now(),
            ttl
        });
    }
    get(key) {
        const item = this.cache.get(key);
        if (!item)
            return null;
        if (Date.now() - item.timestamp > item.ttl) {
            this.cache.delete(key);
            return null;
        }
        return item.data;
    }
    has(key) {
        return this.get(key) !== null;
    }
    delete(key) {
        return this.cache.delete(key);
    }
    clear() {
        this.cache.clear();
    }
    cleanup() {
        const now = Date.now();
        for (const [key, item] of this.cache.entries()) {
            if (now - item.timestamp > item.ttl) {
                this.cache.delete(key);
            }
        }
    }
    startCleanup() {
        this.cleanupInterval = setInterval(() => {
            this.cleanup();
        }, 60000); // Cleanup every minute
    }
    destroy() {
        if (this.cleanupInterval) {
            clearInterval(this.cleanupInterval);
            this.cleanupInterval = null;
        }
        this.clear();
    }
    getStats() {
        return {
            size: this.cache.size,
            maxSize: this.maxSize,
            usage: (this.cache.size / this.maxSize) * 100
        };
    }
}
exports.MemoryManager = MemoryManager;
/**
 * Intersection Observer polyfill for WeChat Mini Program
 */
class IntersectionObserver {
    constructor(callback, options = { threshold: 0, rootMargin: '0px' }) {
        this.targets = new Map();
        this.options = options;
    }
    observe(elementId, callback) {
        this.targets.set(elementId, { element: null, callback });
    }
    unobserve(elementId) {
        this.targets.delete(elementId);
    }
    disconnect() {
        this.targets.clear();
    }
    // Check visibility for WeChat Mini Program
    checkVisibility(scrollTop, windowHeight, elements) {
        elements.forEach((element, index) => {
            const elementId = element.id || `element_${index}`;
            const target = this.targets.get(elementId);
            if (target) {
                const elementTop = element.offsetTop || 0;
                const elementHeight = element.height || 0;
                const elementBottom = elementTop + elementHeight;
                const isVisible = elementBottom >= scrollTop &&
                    elementTop <= scrollTop + windowHeight;
                if (isVisible) {
                    target.callback(element, true);
                }
            }
        });
    }
}
exports.IntersectionObserver = IntersectionObserver;
/**
 * Advanced data structure for efficient list operations
 */
class OptimizedList {
    constructor(keyFn) {
        this.items = [];
        this.indices = new Map();
        this.keyFn = keyFn;
    }
    add(item) {
        const key = this.keyFn(item);
        if (this.indices.has(key))
            return false;
        this.indices.set(key, this.items.length);
        this.items.push(item);
        return true;
    }
    addBatch(items) {
        const added = [];
        items.forEach(item => {
            if (this.add(item)) {
                added.push(item);
            }
        });
        return added;
    }
    remove(key) {
        const index = this.indices.get(key);
        if (index === undefined)
            return false;
        this.items.splice(index, 1);
        this.indices.delete(key);
        // Update indices
        for (let i = index; i < this.items.length; i++) {
            const itemKey = this.keyFn(this.items[i]);
            this.indices.set(itemKey, i);
        }
        return true;
    }
    update(key, updater) {
        const index = this.indices.get(key);
        if (index === undefined)
            return false;
        this.items[index] = updater(this.items[index]);
        return true;
    }
    get(key) {
        const index = this.indices.get(key);
        return index !== undefined ? this.items[index] : undefined;
    }
    getAll() {
        return [...this.items];
    }
    slice(start, end) {
        return this.items.slice(start, end);
    }
    filter(predicate) {
        return this.items.filter(predicate);
    }
    find(predicate) {
        return this.items.find(predicate);
    }
    size() {
        return this.items.length;
    }
    clear() {
        this.items = [];
        this.indices.clear();
    }
}
exports.OptimizedList = OptimizedList;
// Export singleton instances for common use
exports.globalPerformanceMonitor = new PerformanceMonitor();
exports.globalMemoryManager = new MemoryManager();
// Utility functions
const createVirtualScroll = (options) => new VirtualScrollManager(options);
exports.createVirtualScroll = createVirtualScroll;
const createLazyLoader = (options) => new LazyLoadManager(options);
exports.createLazyLoader = createLazyLoader;
const createOptimizedList = (keyFn) => new OptimizedList(keyFn);
exports.createOptimizedList = createOptimizedList;
