/**
 * TyrePro - Form Validation
 * Handles frontend validation for booking and contact forms.
 */
(function () {
  'use strict';

  function getField(form, name) {
    return form.querySelector('[name="' + name + '"]');
  }

  function getErrorEl(field) {
    if (!field) return null;
    const group = field.closest('.form-group');
    return group ? group.querySelector('.field-error') : null;
  }

  function showError(field, message) {
    if (!field) return;
    field.classList.add('error');
    field.classList.remove('valid');
    const err = getErrorEl(field);
    if (err) {
      err.textContent = message;
      err.classList.add('visible');
    }
  }

  function clearError(field) {
    if (!field) return;
    field.classList.remove('error');
    const err = getErrorEl(field);
    if (err) {
      err.textContent = '';
      err.classList.remove('visible');
    }
  }

  function markValid(field) {
    if (!field) return;
    field.classList.remove('error');
    field.classList.add('valid');
    clearError(field);
  }

  function isEmpty(value) {
    return !value || value.trim() === '';
  }

  function isValidEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
  }

  function isValidPhone(value) {
    // Allows digits, spaces, +, -, parentheses; requires at least 7 digits.
    const trimmed = value.trim();
    const digits = trimmed.replace(/\D/g, '');
    return /^[0-9+\-\s()]+$/.test(trimmed) && digits.length >= 7 && digits.length <= 15;
  }

  function isPastDate(value) {
    if (!value) return false;
    const selected = new Date(value + 'T00:00:00');
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return selected < today;
  }

  function setFeedback(form, type, message) {
    const feedback = form.querySelector('.form-feedback');
    if (!feedback) return;
    feedback.className = 'form-feedback ' + (type || '');
    feedback.textContent = message || '';
    if (type) feedback.style.display = 'block';
    else feedback.style.display = 'none';
  }

  function validateField(field) {
    if (!field) return true;
    const name = field.name;
    const value = field.value;
    const tag = field.tagName.toLowerCase();

    // Required check
    if (field.hasAttribute('required') && isEmpty(value)) {
      const label = field.getAttribute('data-label') || 'This field';
      showError(field, label + ' is required.');
      return false;
    }

    // Skip further checks if optional and empty
    if (isEmpty(value)) {
      clearError(field);
      field.classList.remove('valid');
      return true;
    }

    if (name === 'name' || name === 'fullName') {
      if (value.trim().length < 2) {
        showError(field, 'Please enter a valid full name.');
        return false;
      }
    }

    if (field.type === 'email' || name === 'email') {
      if (!isValidEmail(value)) {
        showError(field, 'Please enter a valid email address.');
        return false;
      }
    }

    if (field.type === 'tel' || name === 'phone') {
      if (!isValidPhone(value)) {
        showError(field, 'Please enter a valid phone number.');
        return false;
      }
    }

    if (name === 'vehicleModel' && value.trim().length < 2) {
      showError(field, 'Please enter your vehicle model.');
      return false;
    }

    if (name === 'service' && tag === 'select') {
      if (isEmpty(value)) {
        showError(field, 'Please select a service.');
        return false;
      }
    }

    if (name === 'appointmentDate') {
      if (isPastDate(value)) {
        showError(field, 'Please choose today or a future date.');
        return false;
      }
    }

    if (name === 'message' && field.hasAttribute('required') && value.trim().length < 10) {
      showError(field, 'Please provide a bit more detail (at least 10 characters).');
      return false;
    }

    markValid(field);
    return true;
  }

  function validateForm(form) {
    const fields = Array.from(form.querySelectorAll('input, select, textarea'));
    let valid = true;
    let firstInvalid = null;

    fields.forEach(function (field) {
      // Only validate visible/real form fields
      if (field.type === 'submit' || field.type === 'button' || field.type === 'hidden') return;
      const fieldValid = validateField(field);
      if (!fieldValid) {
        valid = false;
        if (!firstInvalid) firstInvalid = field;
      }
    });

    if (firstInvalid) {
      firstInvalid.focus({ preventScroll: false });
    }
    return valid;
  }

  function bindForm(form) {
    const fields = Array.from(form.querySelectorAll('input, select, textarea'));

    fields.forEach(function (field) {
      if (field.type === 'submit' || field.type === 'button' || field.type === 'hidden') return;

      // Validate on blur for touched fields
      field.addEventListener('blur', function () {
        validateField(field);
      });

      // Clear/validate on input for better UX
      field.addEventListener('input', function () {
        if (field.classList.contains('error')) {
          validateField(field);
        } else {
          // clear stale feedback on change
          const feedback = form.querySelector('.form-feedback');
          if (feedback && feedback.classList.contains('error')) {
            setFeedback(form, '', '');
          }
        }
      });

      field.addEventListener('change', function () {
        validateField(field);
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      setFeedback(form, '', '');

      const isValid = validateForm(form);
      if (!isValid) {
        setFeedback(form, 'error', 'Please correct the highlighted fields and try again.');
        return;
      }

      // Frontend-only demo submission
      const submitBtn = form.querySelector('[type="submit"]');
      const originalText = submitBtn ? submitBtn.textContent : '';

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending...';
      }

      // Simulate a short processing delay for a polished feel
      setTimeout(function () {
        const formType = form.getAttribute('data-form') || 'form';
        if (formType === 'booking') {
          setFeedback(form, 'success', 'Thank you! Your booking request has been received. Our team will contact you shortly to confirm your appointment.');
        } else {
          setFeedback(form, 'success', 'Thank you! Your message has been sent. We\'ll get back to you as soon as possible.');
        }

        form.reset();
        fields.forEach(function (field) {
          field.classList.remove('valid', 'error');
          clearError(field);
        });

        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = originalText;
        }

        // Keep min date for booking date after reset
        const dateInput = form.querySelector('#appointment-date');
        if (dateInput) {
          const today = new Date();
          const yyyy = today.getFullYear();
          const mm = String(today.getMonth() + 1).padStart(2, '0');
          const dd = String(today.getDate()).padStart(2, '0');
          dateInput.min = yyyy + '-' + mm + '-' + dd;
        }
      }, 700);
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    const forms = document.querySelectorAll('form[data-validate="true"]');
    forms.forEach(bindForm);
  });
})();
