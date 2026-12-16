/* ==========================================================================
   BRIDAL VEIL SOURCING — Minimal Vanilla JS (V1.0)
   1. Responsive Mobile Navigation Toggle
   2. Zero-Cost B2B Contact Enquiry Formatter, mailto: Trigger & Clipboard Copy
   ========================================================================== */

(function () {
  'use strict';

  var OFFICIAL_EMAIL = 'jason.yu2026sz@gmail.com';

  /* ------------------------------------------------------------------------
     1. Mobile Navigation Toggle
     ------------------------------------------------------------------------ */
  var navToggle = document.getElementById('nav-toggle');
  var navMenu = document.getElementById('nav-menu');

  if (navToggle && navMenu) {
    navToggle.addEventListener('click', function () {
      var expanded = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!expanded));
      navMenu.classList.toggle('is-open', !expanded);
    });

    navMenu.addEventListener('click', function (event) {
      if (event.target.tagName === 'A' && navMenu.classList.contains('is-open')) {
        navToggle.setAttribute('aria-expanded', 'false');
        navMenu.classList.remove('is-open');
      }
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && navMenu.classList.contains('is-open')) {
        navToggle.setAttribute('aria-expanded', 'false');
        navMenu.classList.remove('is-open');
        navToggle.focus();
      }
    });
  }

  /* ------------------------------------------------------------------------
     2. Contact Page: Pathway Buttons, URL Pre-Selection & B2B Enquiry Form
     ------------------------------------------------------------------------ */
  var enquiryForm = document.getElementById('b2b-enquiry-form');
  if (!enquiryForm) {
    return;
  }

  var enquiryTypeSelect = document.getElementById('enquiry-type');
  var pathwayButtons = document.querySelectorAll('.pathway-btn[data-pathway]');
  var formErrorBanner = document.getElementById('form-error-banner');
  var summaryPanel = document.getElementById('enquiry-summary');
  var previewTextarea = document.getElementById('enquiry-preview');
  var copyBtn = document.getElementById('copy-enquiry-btn');
  var copyFeedback = document.getElementById('copy-feedback');
  var directMailtoBtn = document.getElementById('direct-mailto-btn');

  // Sync pathway banner selection with Enquiry Type dropdown
  function setActivePathway(value) {
    if (enquiryTypeSelect && value) {
      enquiryTypeSelect.value = value;
    }
    pathwayButtons.forEach(function (btn) {
      var isMatch = btn.getAttribute('data-pathway') === value;
      btn.classList.toggle('is-active', isMatch);
      btn.setAttribute('aria-pressed', String(isMatch));
    });
  }

  pathwayButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var val = btn.getAttribute('data-pathway');
      setActivePathway(val);
      enquiryForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  if (enquiryTypeSelect) {
    enquiryTypeSelect.addEventListener('change', function () {
      setActivePathway(enquiryTypeSelect.value);
    });
  }

  // Optional URL parameter pre-fill (e.g., contact.html?style=Cut+Edge+Veils&type=Request+a+Quote)
  try {
    var params = new URLSearchParams(window.location.search);
    var preStyle = params.get('style');
    var preType = params.get('type');
    if (preType && enquiryTypeSelect) {
      Array.prototype.forEach.call(enquiryTypeSelect.options, function (opt) {
        if (opt.value.toLowerCase() === preType.toLowerCase()) {
          setActivePathway(opt.value);
        }
      });
    }
    if (preStyle) {
      var boxes = enquiryForm.querySelectorAll('input[name="product_interest"]');
      boxes.forEach(function (box) {
        if (box.value.toLowerCase() === preStyle.toLowerCase()) {
          box.checked = true;
        }
      });
    }
  } catch (e) {
    // Graceful no-op if URLSearchParams unsupported
  }

  // Field validation helpers
  var requiredFields = [
    { id: 'buyer-name', label: 'Name' },
    { id: 'buyer-company', label: 'Company' },
    { id: 'buyer-email', label: 'Business Email', isEmail: true },
    { id: 'buyer-country', label: 'Country' }
  ];

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function clearFieldError(input) {
    input.classList.remove('is-invalid');
    var msg = document.getElementById(input.id + '-error');
    if (msg) {
      msg.classList.remove('is-visible');
      msg.textContent = '';
    }
  }

  requiredFields.forEach(function (field) {
    var el = document.getElementById(field.id);
    if (el) {
      el.addEventListener('input', function () {
        clearFieldError(el);
      });
      el.addEventListener('change', function () {
        clearFieldError(el);
      });
    }
  });

  var lastFormattedFullText = '';

  enquiryForm.addEventListener('submit', function (event) {
    event.preventDefault();

    var errors = [];
    var firstInvalidEl = null;

    requiredFields.forEach(function (field) {
      var input = document.getElementById(field.id);
      var msgEl = document.getElementById(field.id + '-error');
      var val = input ? input.value.trim() : '';

      clearFieldError(input);

      if (!val) {
        errors.push(field.label + ' is required.');
        if (input) input.classList.add('is-invalid');
        if (msgEl) {
          msgEl.textContent = 'Please enter your ' + field.label.toLowerCase() + '.';
          msgEl.classList.add('is-visible');
        }
        if (!firstInvalidEl) firstInvalidEl = input;
      } else if (field.isEmail && !isValidEmail(val)) {
        errors.push('Please enter a valid business email address.');
        if (input) input.classList.add('is-invalid');
        if (msgEl) {
          msgEl.textContent = 'Please enter a valid business email address.';
          msgEl.classList.add('is-visible');
        }
        if (!firstInvalidEl) firstInvalidEl = input;
      }
    });

    if (errors.length > 0) {
      if (formErrorBanner) {
        formErrorBanner.textContent = 'Please complete all required fields before preparing your email enquiry.';
        formErrorBanner.classList.add('is-visible');
      }
      if (firstInvalidEl) {
        firstInvalidEl.focus();
      }
      return;
    }

    if (formErrorBanner) {
      formErrorBanner.classList.remove('is-visible');
      formErrorBanner.textContent = '';
    }

    // Collect validated form inputs
    var name = document.getElementById('buyer-name').value.trim();
    var company = document.getElementById('buyer-company').value.trim();
    var email = document.getElementById('buyer-email').value.trim();
    var country = document.getElementById('buyer-country').value.trim();
    var website = document.getElementById('buyer-website').value.trim() || 'Not provided';
    var enquiryType = enquiryTypeSelect ? enquiryTypeSelect.value : 'Request a Quote';
    var quantity = document.getElementById('order-quantity').value || 'Not specified';
    var customisation = document.getElementById('customisation-req').value.trim() || 'None specified';
    var message = document.getElementById('buyer-message').value.trim() || 'None provided';

    var selectedProducts = [];
    enquiryForm.querySelectorAll('input[name="product_interest"]:checked').forEach(function (box) {
      selectedProducts.push(box.value);
    });
    var productList = selectedProducts.length > 0 ? selectedProducts.join(', ') : 'Not specified';

    var subject = '[Bridal Veil Sourcing] ' + enquiryType + ' - ' + company + ' (' + country + ')';

    var bodyLines = [
      'Hello Bridal Veil Sourcing Team,',
      '',
      'Please find our B2B bridal veil sourcing enquiry below:',
      '',
      '--- BUYER DETAILS ---',
      'Name: ' + name,
      'Company: ' + company,
      'Business Email: ' + email,
      'Country / Market: ' + country,
      'Website: ' + website,
      '',
      '--- PROJECT SPECIFICATIONS ---',
      'Enquiry Type: ' + enquiryType,
      'Product Interest: ' + productList,
      'Estimated Order Quantity: ' + quantity,
      '',
      'Customisation Requirements:',
      customisation,
      '',
      'Additional Message:',
      message,
      '',
      'Sent via Bridal Veil Sourcing B2B Website'
    ];

    var body = bodyLines.join('\r\n');
    var mailtoHref = 'mailto:' + OFFICIAL_EMAIL +
      '?subject=' + encodeURIComponent(subject) +
      '&body=' + encodeURIComponent(body);

    lastFormattedFullText = [
      'To: ' + OFFICIAL_EMAIL,
      'Subject: ' + subject,
      '',
      bodyLines.join('\n')
    ].join('\n');

    if (previewTextarea) {
      previewTextarea.value = lastFormattedFullText;
    }

    if (directMailtoBtn) {
      directMailtoBtn.setAttribute('href', mailtoHref);
    }

    if (copyFeedback) {
      copyFeedback.textContent = '';
    }

    if (summaryPanel) {
      summaryPanel.classList.add('is-visible');
      summaryPanel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    // Trigger user's configured email client via mailto:
    window.location.href = mailtoHref;
  });

  // Copy Enquiry Details Button
  if (copyBtn && previewTextarea) {
    copyBtn.addEventListener('click', function () {
      var textToCopy = lastFormattedFullText || previewTextarea.value;
      if (!textToCopy) {
        return;
      }

      function showCopied() {
        if (copyFeedback) {
          copyFeedback.textContent = 'Enquiry details copied. Paste into an email to ' + OFFICIAL_EMAIL + '.';
        }
        copyBtn.textContent = 'Copied to Clipboard';
        window.setTimeout(function () {
          copyBtn.textContent = 'Copy Enquiry Details';
        }, 3000);
      }

      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(textToCopy).then(showCopied).catch(function () {
          previewTextarea.select();
          document.execCommand('copy');
          showCopied();
        });
      } else {
        previewTextarea.select();
        document.execCommand('copy');
        showCopied();
      }
    });
  }
})();
