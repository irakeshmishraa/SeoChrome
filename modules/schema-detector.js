/**
 * SEO Dominator Pro - Schema Detector Module
 * Detects and validates structured data markup
 */
'use strict';

const SchemaDetector = {
  // Known schema types and their required properties
  SCHEMA_TYPES: {
    'Organization': { required: ['name'], recommended: ['url', 'logo', 'contactPoint'] },
    'LocalBusiness': { required: ['name', 'address'], recommended: ['telephone', 'openingHours', 'geo'] },
    'Person': { required: ['name'], recommended: ['url', 'image', 'jobTitle'] },
    'Product': { required: ['name'], recommended: ['image', 'description', 'offers', 'review'] },
    'Article': { required: ['headline', 'author'], recommended: ['datePublished', 'image', 'publisher'] },
    'NewsArticle': { required: ['headline', 'author', 'datePublished'], recommended: ['image', 'publisher'] },
    'BlogPosting': { required: ['headline', 'author'], recommended: ['datePublished', 'image'] },
    'FAQPage': { required: ['mainEntity'], recommended: [] },
    'HowTo': { required: ['name', 'step'], recommended: ['image', 'totalTime'] },
    'Recipe': { required: ['name'], recommended: ['image', 'author', 'prepTime', 'cookTime'] },
    'Event': { required: ['name', 'startDate', 'location'], recommended: ['endDate', 'performer', 'offers'] },
    'BreadcrumbList': { required: ['itemListElement'], recommended: [] },
    'WebSite': { required: ['name', 'url'], recommended: ['potentialAction'] },
    'WebPage': { required: ['name'], recommended: ['url', 'description'] },
    'Review': { required: ['reviewRating', 'author'], recommended: ['itemReviewed'] },
    'AggregateRating': { required: ['ratingValue', 'reviewCount'], recommended: [] },
    'VideoObject': { required: ['name', 'description', 'thumbnailUrl', 'uploadDate'], recommended: ['duration', 'contentUrl'] },
    'ImageObject': { required: ['contentUrl'], recommended: ['caption', 'author'] },
    'SoftwareApplication': { required: ['name'], recommended: ['operatingSystem', 'applicationCategory', 'offers'] },
    'Course': { required: ['name', 'provider'], recommended: ['description'] },
    'JobPosting': { required: ['title', 'description', 'hiringOrganization', 'jobLocation'], recommended: ['datePosted', 'validThrough'] }
  },

  /**
   * Detect all structured data on page
   */
  detect(document) {
    const results = {
      jsonLd: this.detectJsonLd(document),
      microdata: this.detectMicrodata(document),
      rdfa: this.detectRdfa(document),
      summary: {}
    };

    results.summary = {
      totalSchemas: results.jsonLd.length + results.microdata.length + results.rdfa.length,
      formats: [],
      types: [],
      valid: 0,
      invalid: 0
    };

    if (results.jsonLd.length > 0) results.summary.formats.push('JSON-LD');
    if (results.microdata.length > 0) results.summary.formats.push('Microdata');
    if (results.rdfa.length > 0) results.summary.formats.push('RDFa');

    const allSchemas = [...results.jsonLd, ...results.microdata, ...results.rdfa];
    allSchemas.forEach(s => {
      if (s.type && !results.summary.types.includes(s.type)) {
        results.summary.types.push(s.type);
      }
      if (s.valid) results.summary.valid++;
      else results.summary.invalid++;
    });

    return results;
  },

  /**
   * Detect JSON-LD structured data
   */
  detectJsonLd(document) {
    const schemas = [];
    const scripts = document.querySelectorAll('script[type="application/ld+json"]');

    scripts.forEach((script, index) => {
      try {
        const data = JSON.parse(script.textContent);
        const items = Array.isArray(data) ? data : [data];

        items.forEach(item => {
          const type = item['@type'] || 'Unknown';
          const validation = this.validateSchema(type, item);

          schemas.push({
            format: 'JSON-LD',
            type,
            valid: validation.valid,
            errors: validation.errors,
            warnings: validation.warnings,
            data: item,
            index
          });
        });
      } catch (e) {
        schemas.push({
          format: 'JSON-LD',
          type: 'Parse Error',
          valid: false,
          errors: [{ message: `Invalid JSON: ${e.message}` }],
          warnings: [],
          index
        });
      }
    });

    return schemas;
  },

  /**
   * Detect Microdata
   */
  detectMicrodata(document) {
    const schemas = [];
    const items = document.querySelectorAll('[itemscope]');

    items.forEach((item, index) => {
      const type = item.getAttribute('itemtype') || '';
      const typeName = type.split('/').pop() || 'Unknown';

      schemas.push({
        format: 'Microdata',
        type: typeName,
        fullType: type,
        valid: !!type,
        errors: type ? [] : [{ message: 'Missing itemtype attribute' }],
        warnings: [],
        properties: this.extractMicrodataProps(item),
        index
      });
    });

    return schemas;
  },

  /**
   * Detect RDFa
   */
  detectRdfa(document) {
    const schemas = [];
    const items = document.querySelectorAll('[typeof]');

    items.forEach((item, index) => {
      schemas.push({
        format: 'RDFa',
        type: item.getAttribute('typeof') || 'Unknown',
        valid: true,
        errors: [],
        warnings: [],
        index
      });
    });

    return schemas;
  },

  /**
   * Validate schema against known requirements
   */
  validateSchema(type, data) {
    const errors = [];
    const warnings = [];
    const spec = this.SCHEMA_TYPES[type];

    if (!spec) {
      return { valid: true, errors: [], warnings: [{ message: `Unknown schema type: ${type}` }] };
    }

    // Check required fields
    spec.required.forEach(field => {
      if (!data[field] && !data[field.toLowerCase()]) {
        errors.push({ message: `Missing required field: ${field}`, field });
      }
    });

    // Check recommended fields
    spec.recommended.forEach(field => {
      if (!data[field] && !data[field.toLowerCase()]) {
        warnings.push({ message: `Missing recommended field: ${field}`, field });
      }
    });

    // Check @context
    if (!data['@context']) {
      warnings.push({ message: 'Missing @context property' });
    }

    return { valid: errors.length === 0, errors, warnings };
  },

  /**
   * Extract microdata properties from an element
   */
  extractMicrodataProps(element) {
    const props = {};
    const items = element.querySelectorAll('[itemprop]');
    items.forEach(item => {
      const name = item.getAttribute('itemprop');
      const value = item.getAttribute('content') || item.textContent?.trim().substring(0, 100) || item.getAttribute('href') || '';
      props[name] = value;
    });
    return props;
  },

  /**
   * Generate schema markup suggestion for a page type
   */
  suggestSchema(pageType) {
    const suggestions = {
      'homepage': { type: 'WebSite', template: { '@context': 'https://schema.org', '@type': 'WebSite', name: '', url: '', potentialAction: { '@type': 'SearchAction', target: '{search_term_string}', 'query-input': 'required name=search_term_string' } } },
      'article': { type: 'Article', template: { '@context': 'https://schema.org', '@type': 'Article', headline: '', author: { '@type': 'Person', name: '' }, datePublished: '', image: '' } },
      'product': { type: 'Product', template: { '@context': 'https://schema.org', '@type': 'Product', name: '', image: '', description: '', offers: { '@type': 'Offer', price: '', priceCurrency: '' } } },
      'local': { type: 'LocalBusiness', template: { '@context': 'https://schema.org', '@type': 'LocalBusiness', name: '', address: { '@type': 'PostalAddress', streetAddress: '', addressLocality: '', addressRegion: '', postalCode: '' }, telephone: '' } },
      'faq': { type: 'FAQPage', template: { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: [{ '@type': 'Question', name: '', acceptedAnswer: { '@type': 'Answer', text: '' } }] } }
    };

    return suggestions[pageType] || null;
  }
};

if (typeof module !== 'undefined') module.exports = SchemaDetector;
