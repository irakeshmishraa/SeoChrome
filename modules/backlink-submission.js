/**
 * SEO Dominator Pro - Safe Backlink Submission Assistant
 * 
 * IMPORTANT: This module only assists with legitimate directory submissions.
 * - Only submits to sites that explicitly allow public submissions
 * - Does NOT bypass CAPTCHAs, authentication, or rate limits
 * - User must manually review and confirm each submission
 * - Complies with each directory's terms of service
 */
'use strict';

const BacklinkSubmission = {
  /**
   * Approved directory categories with legitimate submission URLs
   */
  DIRECTORIES: {
    businessDirectories: [
      { name: 'Google Business Profile', url: 'https://business.google.com', type: 'Local', authority: 'Very High', free: true },
      { name: 'Bing Places', url: 'https://www.bingplaces.com', type: 'Local', authority: 'High', free: true },
      { name: 'Apple Maps Connect', url: 'https://mapsconnect.apple.com', type: 'Local', authority: 'High', free: true },
      { name: 'Yelp for Business', url: 'https://biz.yelp.com', type: 'Business', authority: 'High', free: true },
      { name: 'Better Business Bureau', url: 'https://www.bbb.org', type: 'Business', authority: 'High', free: false },
      { name: 'Foursquare', url: 'https://business.foursquare.com', type: 'Local', authority: 'Medium', free: true },
      { name: 'Yellow Pages', url: 'https://www.yellowpages.com', type: 'Business', authority: 'Medium', free: true },
      { name: 'Manta', url: 'https://www.manta.com', type: 'Business', authority: 'Medium', free: true }
    ],

    socialProfiles: [
      { name: 'LinkedIn Company', url: 'https://www.linkedin.com/company/setup/new/', type: 'Social', authority: 'Very High', free: true },
      { name: 'Facebook Business', url: 'https://www.facebook.com/pages/create', type: 'Social', authority: 'Very High', free: true },
      { name: 'Twitter/X', url: 'https://twitter.com/i/flow/signup', type: 'Social', authority: 'Very High', free: true },
      { name: 'Pinterest Business', url: 'https://business.pinterest.com', type: 'Social', authority: 'High', free: true },
      { name: 'YouTube Channel', url: 'https://www.youtube.com/create_channel', type: 'Social', authority: 'Very High', free: true },
      { name: 'Instagram Business', url: 'https://business.instagram.com', type: 'Social', authority: 'Very High', free: true }
    ],

    web20Platforms: [
      { name: 'Medium', url: 'https://medium.com/new-story', type: 'Web 2.0', authority: 'High', free: true },
      { name: 'WordPress.com', url: 'https://wordpress.com/start', type: 'Web 2.0', authority: 'High', free: true },
      { name: 'Blogger', url: 'https://www.blogger.com/create-blog.g', type: 'Web 2.0', authority: 'High', free: true },
      { name: 'Tumblr', url: 'https://www.tumblr.com/register', type: 'Web 2.0', authority: 'Medium', free: true },
      { name: 'About.me', url: 'https://about.me/signup', type: 'Web 2.0', authority: 'Medium', free: true },
      { name: 'Wix', url: 'https://www.wix.com/signin', type: 'Web 2.0', authority: 'Medium', free: true }
    ],

    industryDirectories: [
      { name: 'Crunchbase', url: 'https://www.crunchbase.com/register', type: 'Tech/Startup', authority: 'High', free: true },
      { name: 'AngelList', url: 'https://angel.co/join', type: 'Tech/Startup', authority: 'High', free: true },
      { name: 'Product Hunt', url: 'https://www.producthunt.com', type: 'Tech/Startup', authority: 'High', free: true },
      { name: 'G2', url: 'https://www.g2.com', type: 'Software', authority: 'High', free: true },
      { name: 'Capterra', url: 'https://www.capterra.com', type: 'Software', authority: 'High', free: true },
      { name: 'TrustPilot', url: 'https://business.trustpilot.com', type: 'Reviews', authority: 'High', free: true }
    ],

    citationSites: [
      { name: 'Hotfrog', url: 'https://www.hotfrog.com', type: 'Citation', authority: 'Medium', free: true },
      { name: 'Cylex', url: 'https://www.cylex.com', type: 'Citation', authority: 'Medium', free: true },
      { name: 'eLocal', url: 'https://www.elocal.com', type: 'Citation', authority: 'Medium', free: true },
      { name: 'Brownbook', url: 'https://www.brownbook.net', type: 'Citation', authority: 'Medium', free: true },
      { name: 'Hub.biz', url: 'https://www.hub.biz', type: 'Citation', authority: 'Low', free: true }
    ]
  },

  /**
   * Get all directories for a given category
   */
  getDirectories(category = 'all') {
    if (category === 'all') {
      return Object.values(this.DIRECTORIES).flat();
    }
    return this.DIRECTORIES[category] || [];
  },

  /**
   * Get directories filtered by criteria
   */
  filterDirectories(options = {}) {
    let dirs = this.getDirectories('all');

    if (options.freeOnly) {
      dirs = dirs.filter(d => d.free);
    }
    if (options.minAuthority) {
      const levels = { 'Low': 1, 'Medium': 2, 'High': 3, 'Very High': 4 };
      const minLevel = levels[options.minAuthority] || 0;
      dirs = dirs.filter(d => (levels[d.authority] || 0) >= minLevel);
    }
    if (options.type) {
      dirs = dirs.filter(d => d.type.toLowerCase().includes(options.type.toLowerCase()));
    }

    return dirs;
  },

  /**
   * Prepare submission data for auto-fill
   */
  prepareSubmissionData(businessInfo) {
    return {
      name: businessInfo.brandName || '',
      url: businessInfo.websiteUrl || '',
      description: businessInfo.description || '',
      shortDescription: (businessInfo.description || '').substring(0, 150),
      keywords: businessInfo.keywords || '',
      email: businessInfo.email || '',
      phone: businessInfo.phone || '',
      address: businessInfo.address || '',
      city: businessInfo.city || '',
      state: businessInfo.state || '',
      zip: businessInfo.zip || '',
      country: businessInfo.country || 'United States',
      category: businessInfo.category || 'Business Services',
      yearFounded: businessInfo.yearFounded || '',
      employees: businessInfo.employees || '',
      socialLinks: businessInfo.socialLinks || {}
    };
  },

  /**
   * Create a submission record
   */
  createSubmission(directory, businessInfo, status = 'pending') {
    return {
      id: Date.now().toString(36) + Math.random().toString(36).substr(2, 5),
      directory: directory.name,
      directoryUrl: directory.url,
      directoryType: directory.type,
      businessUrl: businessInfo.websiteUrl,
      businessName: businessInfo.brandName,
      status, // pending, submitted, approved, rejected, live
      submittedAt: status === 'submitted' ? Date.now() : null,
      createdAt: Date.now(),
      lastChecked: null,
      notes: ''
    };
  },

  /**
   * Get submission statistics
   */
  getStats(submissions) {
    return {
      total: submissions.length,
      pending: submissions.filter(s => s.status === 'pending').length,
      submitted: submissions.filter(s => s.status === 'submitted').length,
      approved: submissions.filter(s => s.status === 'approved').length,
      rejected: submissions.filter(s => s.status === 'rejected').length,
      live: submissions.filter(s => s.status === 'live').length
    };
  },

  /**
   * Generate submission workflow steps
   */
  getWorkflowSteps(directory) {
    return [
      { step: 1, action: 'open', description: `Open ${directory.name} registration/submission page` },
      { step: 2, action: 'register', description: 'Create account or sign in (if required)' },
      { step: 3, action: 'autofill', description: 'Auto-fill available form fields with your business data' },
      { step: 4, action: 'review', description: 'Review all filled information for accuracy' },
      { step: 5, action: 'submit', description: 'Manually confirm and submit the listing' },
      { step: 6, action: 'verify', description: 'Complete any email/phone verification if required' },
      { step: 7, action: 'track', description: 'Record submission and monitor approval status' }
    ];
  }
};

if (typeof module !== 'undefined') module.exports = BacklinkSubmission;
