/**
 * SEO Dominator Pro - Rank Tracker Module
 * Tracks keyword positions over time using IndexedDB
 */
'use strict';

const RankTracker = {
  DB_NAME: 'SEODominatorRankDB',
  DB_VERSION: 1,

  /**
   * Initialize IndexedDB for rank storage
   */
  async initDB() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.DB_NAME, this.DB_VERSION);

      request.onupgradeneeded = (event) => {
        const db = event.target.result;

        if (!db.objectStoreNames.contains('keywords')) {
          const kwStore = db.createObjectStore('keywords', { keyPath: 'id' });
          kwStore.createIndex('domain', 'domain', { unique: false });
          kwStore.createIndex('keyword', 'keyword', { unique: false });
        }

        if (!db.objectStoreNames.contains('history')) {
          const histStore = db.createObjectStore('history', { keyPath: 'id' });
          histStore.createIndex('keywordId', 'keywordId', { unique: false });
          histStore.createIndex('date', 'date', { unique: false });
        }

        if (!db.objectStoreNames.contains('alerts')) {
          db.createObjectStore('alerts', { keyPath: 'id' });
        }
      };

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  },

  /**
   * Add keyword to tracking
   */
  async addKeyword(domain, keyword, options = {}) {
    const db = await this.initDB();
    const id = `${domain}_${keyword}`.replace(/[^a-z0-9]/gi, '_');

    const entry = {
      id,
      domain,
      keyword,
      searchEngine: options.searchEngine || 'google',
      country: options.country || 'us',
      language: options.language || 'en',
      currentPosition: null,
      previousPosition: null,
      bestPosition: null,
      addedAt: Date.now(),
      lastChecked: null,
      tags: options.tags || []
    };

    return new Promise((resolve, reject) => {
      const tx = db.transaction('keywords', 'readwrite');
      tx.objectStore('keywords').put(entry);
      tx.oncomplete = () => resolve(entry);
      tx.onerror = () => reject(tx.error);
    });
  },

  /**
   * Remove keyword from tracking
   */
  async removeKeyword(id) {
    const db = await this.initDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('keywords', 'readwrite');
      tx.objectStore('keywords').delete(id);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
    });
  },

  /**
   * Get all tracked keywords for a domain
   */
  async getKeywords(domain) {
    const db = await this.initDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('keywords', 'readonly');
      const index = tx.objectStore('keywords').index('domain');
      const request = index.getAll(domain);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  },

  /**
   * Get all tracked keywords
   */
  async getAllKeywords() {
    const db = await this.initDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('keywords', 'readonly');
      const request = tx.objectStore('keywords').getAll();
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  },

  /**
   * Record a rank check result
   */
  async recordPosition(keywordId, position) {
    const db = await this.initDB();

    // Update keyword
    const kwTx = db.transaction('keywords', 'readwrite');
    const kwStore = kwTx.objectStore('keywords');
    const kwRequest = kwStore.get(keywordId);

    return new Promise((resolve, reject) => {
      kwRequest.onsuccess = () => {
        const kw = kwRequest.result;
        if (!kw) { reject(new Error('Keyword not found')); return; }

        kw.previousPosition = kw.currentPosition;
        kw.currentPosition = position;
        kw.lastChecked = Date.now();
        if (!kw.bestPosition || position < kw.bestPosition) {
          kw.bestPosition = position;
        }
        kwStore.put(kw);

        // Add to history
        const histTx = db.transaction('history', 'readwrite');
        const histEntry = {
          id: `${keywordId}_${Date.now()}`,
          keywordId,
          position,
          date: new Date().toISOString().split('T')[0],
          timestamp: Date.now()
        };
        histTx.objectStore('history').add(histEntry);
        histTx.oncomplete = () => resolve(kw);
        histTx.onerror = () => reject(histTx.error);
      };
      kwRequest.onerror = () => reject(kwRequest.error);
    });
  },

  /**
   * Get position history for a keyword
   */
  async getHistory(keywordId, days = 30) {
    const db = await this.initDB();
    const cutoff = Date.now() - (days * 86400000);

    return new Promise((resolve, reject) => {
      const tx = db.transaction('history', 'readonly');
      const index = tx.objectStore('history').index('keywordId');
      const request = index.getAll(keywordId);
      request.onsuccess = () => {
        const results = request.result.filter(r => r.timestamp >= cutoff);
        results.sort((a, b) => a.timestamp - b.timestamp);
        resolve(results);
      };
      request.onerror = () => reject(request.error);
    });
  },

  /**
   * Check for ranking changes and create alerts
   */
  async checkAlerts(keywords) {
    const alerts = [];

    keywords.forEach(kw => {
      if (kw.currentPosition && kw.previousPosition) {
        const change = kw.previousPosition - kw.currentPosition;

        if (change >= 5) {
          alerts.push({
            id: `alert_${kw.id}_${Date.now()}`,
            type: 'improvement',
            keyword: kw.keyword,
            domain: kw.domain,
            change,
            from: kw.previousPosition,
            to: kw.currentPosition,
            timestamp: Date.now()
          });
        } else if (change <= -5) {
          alerts.push({
            id: `alert_${kw.id}_${Date.now()}`,
            type: 'drop',
            keyword: kw.keyword,
            domain: kw.domain,
            change,
            from: kw.previousPosition,
            to: kw.currentPosition,
            timestamp: Date.now()
          });
        }
      }
    });

    // Store alerts
    if (alerts.length > 0) {
      const db = await this.initDB();
      const tx = db.transaction('alerts', 'readwrite');
      alerts.forEach(alert => tx.objectStore('alerts').put(alert));
    }

    return alerts;
  },

  /**
   * Get ranking summary statistics
   */
  getSummary(keywords) {
    const total = keywords.length;
    const withPosition = keywords.filter(k => k.currentPosition !== null);
    const top3 = withPosition.filter(k => k.currentPosition <= 3).length;
    const top10 = withPosition.filter(k => k.currentPosition <= 10).length;
    const top20 = withPosition.filter(k => k.currentPosition <= 20).length;
    const top50 = withPosition.filter(k => k.currentPosition <= 50).length;
    const improved = withPosition.filter(k => k.previousPosition && k.currentPosition < k.previousPosition).length;
    const declined = withPosition.filter(k => k.previousPosition && k.currentPosition > k.previousPosition).length;
    const unchanged = withPosition.filter(k => k.previousPosition && k.currentPosition === k.previousPosition).length;
    const avgPosition = withPosition.length > 0
      ? +(withPosition.reduce((s, k) => s + k.currentPosition, 0) / withPosition.length).toFixed(1)
      : null;

    return { total, tracked: withPosition.length, top3, top10, top20, top50, improved, declined, unchanged, avgPosition };
  }
};

if (typeof module !== 'undefined') module.exports = RankTracker;
