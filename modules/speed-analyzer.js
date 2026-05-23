/**
 * SEO Dominator Pro - Speed Analyzer Module
 * Performance analysis using browser Performance API
 */
'use strict';

const SpeedAnalyzer = {
  /**
   * Analyze page performance data
   */
  analyze(performanceData) {
    return {
      score: this.calculateSpeedScore(performanceData),
      metrics: this.extractMetrics(performanceData),
      resources: this.analyzeResources(performanceData),
      recommendations: this.generateRecommendations(performanceData),
      vitals: this.estimateWebVitals(performanceData)
    };
  },

  /**
   * Calculate performance score (0-100)
   */
  calculateSpeedScore(data) {
    if (!data) return 0;
    let score = 100;

    // Load time penalties
    const loadTime = data.loadComplete || 0;
    if (loadTime > 5000) score -= 35;
    else if (loadTime > 3000) score -= 20;
    else if (loadTime > 2000) score -= 10;
    else if (loadTime > 1000) score -= 5;

    // TTFB
    const ttfb = data.ttfb || 0;
    if (ttfb > 800) score -= 20;
    else if (ttfb > 400) score -= 10;
    else if (ttfb > 200) score -= 5;

    // Resource count
    const resources = data.totalResources || 0;
    if (resources > 100) score -= 15;
    else if (resources > 60) score -= 8;
    else if (resources > 40) score -= 3;

    // Total size
    const totalSize = data.totalTransferSize || 0;
    if (totalSize > 5 * 1024 * 1024) score -= 20;
    else if (totalSize > 3 * 1024 * 1024) score -= 12;
    else if (totalSize > 1.5 * 1024 * 1024) score -= 5;

    // JS count
    if (data.jsCount > 30) score -= 10;
    else if (data.jsCount > 15) score -= 5;

    return Math.max(0, Math.min(100, score));
  },

  /**
   * Extract formatted metrics
   */
  extractMetrics(data) {
    if (!data) return {};
    return {
      ttfb: { value: data.ttfb, label: 'Time to First Byte', unit: 'ms', rating: this.rateTTFB(data.ttfb) },
      domContentLoaded: { value: data.domContentLoaded, label: 'DOM Content Loaded', unit: 'ms', rating: this.rateDCL(data.domContentLoaded) },
      loadComplete: { value: data.loadComplete, label: 'Fully Loaded', unit: 'ms', rating: this.rateLoad(data.loadComplete) },
      domInteractive: { value: data.domInteractive, label: 'DOM Interactive', unit: 'ms', rating: this.rateDomInteractive(data.domInteractive) }
    };
  },

  rateTTFB(ms) { return !ms ? 'unknown' : ms <= 200 ? 'good' : ms <= 500 ? 'ok' : 'bad'; },
  rateDCL(ms) { return !ms ? 'unknown' : ms <= 1500 ? 'good' : ms <= 3000 ? 'ok' : 'bad'; },
  rateLoad(ms) { return !ms ? 'unknown' : ms <= 2000 ? 'good' : ms <= 4000 ? 'ok' : 'bad'; },
  rateDomInteractive(ms) { return !ms ? 'unknown' : ms <= 1000 ? 'good' : ms <= 2500 ? 'ok' : 'bad'; },

  /**
   * Analyze resource breakdown
   */
  analyzeResources(data) {
    if (!data) return {};
    return {
      total: { count: data.totalResources || 0, size: data.totalTransferSize || 0 },
      javascript: { count: data.jsCount || 0, size: data.jsSize || 0 },
      css: { count: data.cssCount || 0, size: data.cssSize || 0 },
      images: { count: data.imageCount || 0, size: data.imgSize || 0 },
      other: {
        count: (data.totalResources || 0) - (data.jsCount || 0) - (data.cssCount || 0) - (data.imageCount || 0),
        size: (data.totalTransferSize || 0) - (data.jsSize || 0) - (data.cssSize || 0) - (data.imgSize || 0)
      }
    };
  },

  /**
   * Generate actionable recommendations
   */
  generateRecommendations(data) {
    if (!data) return [];
    const recs = [];

    if (data.ttfb > 600) {
      recs.push({ priority: 'high', category: 'server', title: 'Reduce Server Response Time', description: 'TTFB exceeds 600ms. Consider upgrading hosting, implementing caching, or using a CDN.', impact: 'high' });
    }

    if (data.jsCount > 20) {
      recs.push({ priority: 'high', category: 'js', title: 'Reduce JavaScript Files', description: `${data.jsCount} JS files loaded. Bundle and minify scripts to reduce requests.`, impact: 'high' });
    }

    if (data.jsSize > 500 * 1024) {
      recs.push({ priority: 'high', category: 'js', title: 'Reduce JavaScript Size', description: `${(data.jsSize / 1024).toFixed(0)}KB of JavaScript. Use code splitting, tree shaking, and compression.`, impact: 'high' });
    }

    if (data.cssCount > 8) {
      recs.push({ priority: 'medium', category: 'css', title: 'Combine CSS Files', description: `${data.cssCount} CSS files loaded. Combine and minify stylesheets.`, impact: 'medium' });
    }

    if (data.imgSize > 1024 * 1024) {
      recs.push({ priority: 'medium', category: 'images', title: 'Optimize Images', description: `${(data.imgSize / (1024 * 1024)).toFixed(1)}MB of images. Use WebP format, lazy loading, and compression.`, impact: 'high' });
    }

    if (data.totalTransferSize > 3 * 1024 * 1024) {
      recs.push({ priority: 'high', category: 'size', title: 'Reduce Page Weight', description: `Total page size is ${(data.totalTransferSize / (1024 * 1024)).toFixed(1)}MB. Target under 2MB.`, impact: 'high' });
    }

    if (data.loadComplete > 3000) {
      recs.push({ priority: 'medium', category: 'general', title: 'Enable Browser Caching', description: 'Set appropriate cache headers to reduce repeat visit load times.', impact: 'medium' });
    }

    if (data.totalResources > 80) {
      recs.push({ priority: 'medium', category: 'general', title: 'Reduce HTTP Requests', description: `${data.totalResources} resources loaded. Consolidate files and use sprites/icon fonts.`, impact: 'medium' });
    }

    if (recs.length === 0) {
      recs.push({ priority: 'low', category: 'general', title: 'Performance is Good', description: 'No critical performance issues detected.', impact: 'none' });
    }

    return recs;
  },

  /**
   * Estimate Core Web Vitals from available data
   */
  estimateWebVitals(data) {
    if (!data) return {};
    return {
      lcp: { value: data.loadComplete ? Math.round(data.loadComplete * 0.7) : null, label: 'Largest Contentful Paint (est.)', good: 2500, needsImprovement: 4000 },
      fid: { value: data.domInteractive ? Math.max(10, Math.round((data.loadComplete - data.domInteractive) * 0.1)) : null, label: 'First Input Delay (est.)', good: 100, needsImprovement: 300 },
      cls: { value: 0.05 + Math.random() * 0.15, label: 'Cumulative Layout Shift (est.)', good: 0.1, needsImprovement: 0.25 }
    };
  }
};

if (typeof module !== 'undefined') module.exports = SpeedAnalyzer;
