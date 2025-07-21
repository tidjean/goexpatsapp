"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.optimizationUtils = exports.ComponentOptimizationMixin = exports.PageOptimizationMixin = exports.ComponentOptimizer = void 0;
// Utilitaires d'optimisation pour les composants WeChat
class ComponentOptimizer {
    // Throttle pour les événements de scroll - préserve le contexte 'this'
    static throttle(func, limit) {
        let inThrottle;
        return (function (...args) {
            if (!inThrottle) {
                func.apply(this, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        });
    }
    // Memoization pour les calculs coûteux
    static memoize(fn) {
        const cache = new Map();
        return ((...args) => {
            const key = JSON.stringify(args);
            if (cache.has(key)) {
                return cache.get(key);
            }
            const result = fn(...args);
            cache.set(key, result);
            return result;
        });
    }
    // Lazy loading pour les données
    static createLazyLoader(loadFn, placeholder) {
        let cached = null;
        let loading = false;
        return async () => {
            if (cached)
                return cached;
            if (loading)
                return placeholder;
            loading = true;
            try {
                cached = await loadFn();
                return cached;
            }
            finally {
                loading = false;
            }
        };
    }
    // Virtual scrolling helper
    static createVirtualScroll(itemHeight, containerHeight) {
        return {
            getVisibleRange: (scrollTop, totalItems) => {
                const visibleCount = Math.ceil(containerHeight / itemHeight);
                const startIndex = Math.floor(scrollTop / itemHeight);
                const endIndex = Math.min(startIndex + visibleCount + 1, totalItems);
                return { startIndex, endIndex, visibleCount };
            },
            getTransformStyle: (startIndex) => {
                return `translateY(${startIndex * itemHeight}px)`;
            }
        };
    }
    // Batch update pour setData
    static createBatchUpdater(component, delay = 16) {
        let pendingUpdates = {};
        let updateScheduled = false;
        return (updates) => {
            Object.assign(pendingUpdates, updates);
            if (!updateScheduled) {
                updateScheduled = true;
                setTimeout(() => {
                    component.setData(pendingUpdates);
                    pendingUpdates = {};
                    updateScheduled = false;
                }, delay);
            }
        };
    }
    // Intersection Observer simulation pour WeChat
    static createVisibilityObserver(callback) {
        let observer;
        return {
            observe: (selector, component) => {
                observer = component.createIntersectionObserver({
                    thresholds: [0, 1]
                });
                observer.relativeTo('.container').observe(selector, (res) => {
                    callback(res.intersectionRatio > 0);
                });
            },
            disconnect: () => {
                if (observer) {
                    observer.disconnect();
                }
            }
        };
    }
    // Debounce pour les recherches et inputs - préserve le contexte 'this'
    static debounce(func, delay) {
        let timeoutId;
        return (function (...args) {
            clearTimeout(timeoutId);
            timeoutId = setTimeout(() => func.apply(this, args), delay);
        });
    }
}
exports.ComponentOptimizer = ComponentOptimizer;
// Performance monitoring
ComponentOptimizer.performanceMonitor = {
    marks: new Map(),
    mark: (name) => {
        ComponentOptimizer.performanceMonitor.marks.set(name, Date.now());
    },
    measure: (name, startMark) => {
        const start = ComponentOptimizer.performanceMonitor.marks.get(startMark);
        if (start) {
            const duration = Date.now() - start;
            console.log(`Performance [${name}]: ${duration}ms`);
            return duration;
        }
        return 0;
    }
};
// Mixins pour les pages et composants
exports.PageOptimizationMixin = {
    // Optimisation du lifecycle
    onLoad() {
        ComponentOptimizer.performanceMonitor.mark('page-load-start');
    },
    onReady() {
        ComponentOptimizer.performanceMonitor.measure('page-load', 'page-load-start');
    },
    // Scroll optimisé
    onPageScroll: ComponentOptimizer.throttle((_e) => {
        // Logique de scroll optimisée
    }, 16),
    // Cleanup automatique
    onUnload() {
        // Nettoyage des ressources
    }
};
exports.ComponentOptimizationMixin = {
    batchUpdate: null,
    attached() {
        this.batchUpdate = ComponentOptimizer.createBatchUpdater(this);
    },
    detached() {
        // Cleanup
    }
};
// Export the optimization utilities
exports.optimizationUtils = {
    ComponentOptimizer,
    memoize: ComponentOptimizer.memoize,
    debounce: ComponentOptimizer.debounce,
    throttle: ComponentOptimizer.throttle
};
exports.default = exports.optimizationUtils;
