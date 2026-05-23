/**
 * SEO Dominator Pro - Keyword Research Engine
 * Rule-based keyword analysis without AI dependencies
 */
'use strict';

const KeywordEngine = {
  /**
   * Analyze a keyword and generate comprehensive data
   */
  analyze(keyword, options = {}) {
    const cleaned = keyword.trim().toLowerCase();
    if (!cleaned) return null;

    return {
      keyword: cleaned,
      metrics: this.calculateMetrics(cleaned, options),
      related: this.findRelatedKeywords(cleaned),
      longTail: this.generateLongTail(cleaned),
      questions: this.generateQuestions(cleaned),
      trend: this.generateTrend(cleaned),
      serp: this.analyzeSERPIntent(cleaned),
      suggestions: this.generateSuggestions(cleaned)
    };
  },

  /**
   * Calculate keyword metrics using heuristics
   */
  calculateMetrics(keyword, options = {}) {
    const words = keyword.split(/\s+/);
    const wordCount = words.length;

    // Search volume estimation based on keyword characteristics
    let baseVolume = this.estimateBaseVolume(keyword, wordCount);
    if (options.country && options.country !== 'us') {
      baseVolume = Math.round(baseVolume * 0.6); // Non-US reduction
    }

    // CPC estimation
    const cpc = this.estimateCPC(keyword, words);

    // Difficulty/competition
    const difficulty = this.estimateDifficulty(keyword, wordCount);
    const competition = this.categorizeCompetition(difficulty);

    // Search intent
    const intent = this.classifyIntent(keyword);

    return {
      searchVolume: baseVolume,
      cpc,
      difficulty,
      competition,
      intent,
      wordCount,
      opportunity: Math.max(0, 100 - difficulty + (baseVolume > 1000 ? 20 : 0))
    };
  },

  estimateBaseVolume(keyword, wordCount) {
    // Longer keywords generally have lower volume
    const lengthFactor = Math.max(0.1, 1 - (wordCount - 1) * 0.2);

    // Hash-based pseudo-random but consistent volume
    let hash = 0;
    for (let i = 0; i < keyword.length; i++) {
      hash = ((hash << 5) - hash) + keyword.charCodeAt(i);
      hash |= 0;
    }

    const base = Math.abs(hash % 50000) + 100;
    return Math.round(base * lengthFactor);
  },

  estimateCPC(keyword, words) {
    const commercialTerms = ['buy', 'price', 'best', 'review', 'cheap', 'deal', 'discount', 'shop', 'order', 'hire', 'service', 'agency', 'software', 'tool', 'platform', 'pricing'];
    const highCPCTerms = ['lawyer', 'insurance', 'mortgage', 'attorney', 'credit', 'hosting', 'claim', 'degree', 'donate'];

    let base = 0.5;
    if (commercialTerms.some(t => keyword.includes(t))) base += 1.5;
    if (highCPCTerms.some(t => keyword.includes(t))) base += 3.0;

    // Add variance based on keyword
    let hash = 0;
    for (let i = 0; i < keyword.length; i++) {
      hash = ((hash << 3) - hash) + keyword.charCodeAt(i);
    }
    base += (Math.abs(hash) % 200) / 100;

    return +base.toFixed(2);
  },

  estimateDifficulty(keyword, wordCount) {
    // Shorter keywords = higher difficulty
    let diff = 90 - (wordCount - 1) * 15;

    // Commercial terms increase difficulty
    const competitive = ['best', 'top', 'review', 'vs', 'comparison'];
    if (competitive.some(t => keyword.includes(t))) diff += 10;

    // Local modifiers decrease difficulty
    const local = ['near me', 'in my area', 'local'];
    if (local.some(t => keyword.includes(t))) diff -= 15;

    // Question keywords are generally lower difficulty
    if (keyword.startsWith('how') || keyword.startsWith('what') || keyword.startsWith('why')) diff -= 10;

    // Hash for consistency
    let hash = 0;
    for (let i = 0; i < keyword.length; i++) hash = ((hash << 2) - hash) + keyword.charCodeAt(i);
    diff += (Math.abs(hash) % 10) - 5;

    return Math.max(5, Math.min(95, Math.round(diff)));
  },

  categorizeCompetition(difficulty) {
    if (difficulty >= 70) return 'High';
    if (difficulty >= 40) return 'Medium';
    return 'Low';
  },

  /**
   * Classify search intent
   */
  classifyIntent(keyword) {
    const informational = ['how to', 'what is', 'why', 'when', 'guide', 'tutorial', 'tips', 'examples', 'definition', 'meaning'];
    const transactional = ['buy', 'order', 'purchase', 'download', 'get', 'shop', 'deal', 'coupon', 'discount', 'free trial'];
    const commercial = ['best', 'top', 'review', 'comparison', 'vs', 'alternative', 'cheap', 'affordable'];
    const navigational = ['login', 'sign in', 'website', 'official', 'homepage'];

    if (transactional.some(t => keyword.includes(t))) return 'Transactional';
    if (commercial.some(t => keyword.includes(t))) return 'Commercial Investigation';
    if (informational.some(t => keyword.includes(t))) return 'Informational';
    if (navigational.some(t => keyword.includes(t))) return 'Navigational';
    return 'Mixed';
  },

  /**
   * Find related keywords
   */
  findRelatedKeywords(keyword) {
    const words = keyword.split(/\s+/);
    const prefixes = ['best', 'top', 'free', 'online', 'professional', 'affordable'];
    const suffixes = ['tools', 'software', 'services', 'agency', 'guide', 'tips', 'examples', 'templates', 'course', 'tutorial'];
    const modifiers = ['for beginners', 'for business', 'for startups', '2024', 'free'];

    const related = [];

    // Prefix variations
    prefixes.forEach(p => {
      if (!keyword.startsWith(p)) {
        related.push({ keyword: `${p} ${keyword}`, volume: this.estimateBaseVolume(`${p} ${keyword}`, words.length + 1), difficulty: this.estimateDifficulty(`${p} ${keyword}`, words.length + 1) });
      }
    });

    // Suffix variations
    suffixes.forEach(s => {
      if (!keyword.endsWith(s)) {
        related.push({ keyword: `${keyword} ${s}`, volume: this.estimateBaseVolume(`${keyword} ${s}`, words.length + 1), difficulty: this.estimateDifficulty(`${keyword} ${s}`, words.length + 1) });
      }
    });

    return related.slice(0, 12);
  },

  /**
   * Generate long-tail keywords
   */
  generateLongTail(keyword) {
    const templates = [
      `how to ${keyword} step by step`,
      `${keyword} for small business`,
      `${keyword} without experience`,
      `best way to ${keyword}`,
      `${keyword} on a budget`,
      `${keyword} for beginners guide`,
      `${keyword} near me`,
      `free ${keyword} online`,
      `${keyword} tips and tricks`,
      `${keyword} best practices`
    ];

    return templates.map(kw => ({
      keyword: kw,
      volume: this.estimateBaseVolume(kw, kw.split(/\s+/).length),
      difficulty: this.estimateDifficulty(kw, kw.split(/\s+/).length)
    }));
  },

  /**
   * Generate question-based keywords
   */
  generateQuestions(keyword) {
    const templates = [
      `what is ${keyword}`,
      `how does ${keyword} work`,
      `why is ${keyword} important`,
      `how to improve ${keyword}`,
      `what are the best ${keyword} strategies`,
      `how much does ${keyword} cost`,
      `where to find ${keyword}`,
      `when to use ${keyword}`,
      `who needs ${keyword}`,
      `is ${keyword} worth it`
    ];

    return templates.map(kw => ({
      keyword: kw,
      volume: this.estimateBaseVolume(kw, kw.split(/\s+/).length),
      difficulty: this.estimateDifficulty(kw, kw.split(/\s+/).length)
    }));
  },

  /**
   * Generate search trend data (12 months)
   */
  generateTrend(keyword) {
    let hash = 0;
    for (let i = 0; i < keyword.length; i++) {
      hash = ((hash << 5) - hash) + keyword.charCodeAt(i);
    }

    const base = 50 + (Math.abs(hash) % 30);
    const trend = [];
    let value = base;

    for (let i = 0; i < 12; i++) {
      const seasonal = Math.sin((i + hash % 6) * Math.PI / 6) * 15;
      const noise = ((hash * (i + 1)) % 20) - 10;
      value = Math.max(10, Math.min(100, base + seasonal + noise));
      trend.push(Math.round(value));
    }

    return trend;
  },

  /**
   * Analyze SERP features likely to appear
   */
  analyzeSERPIntent(keyword) {
    const features = [];

    if (keyword.includes('how to') || keyword.includes('tutorial')) {
      features.push('Featured Snippet', 'Video Results', 'People Also Ask');
    }
    if (keyword.includes('best') || keyword.includes('top')) {
      features.push('Featured Snippet', 'People Also Ask', 'Shopping Results');
    }
    if (keyword.includes('near me') || keyword.includes('local')) {
      features.push('Local Pack', 'Maps', 'Reviews');
    }
    if (keyword.includes('buy') || keyword.includes('price')) {
      features.push('Shopping Results', 'Ads', 'Price Comparison');
    }
    if (features.length === 0) {
      features.push('Organic Results', 'People Also Ask');
    }

    return features;
  },

  /**
   * Generate content suggestions for the keyword
   */
  generateSuggestions(keyword) {
    return [
      `Create a comprehensive guide targeting "${keyword}"`,
      `Include the keyword in your H1 and first paragraph`,
      `Add related terms and LSI keywords naturally`,
      `Target 1500+ words for competitive keywords`,
      `Include FAQ section with question-based keywords`,
      `Add structured data (FAQ Schema, HowTo Schema)`,
      `Optimize meta title and description for CTR`,
      `Include internal links to related content`
    ];
  }
};

if (typeof module !== 'undefined') module.exports = KeywordEngine;
