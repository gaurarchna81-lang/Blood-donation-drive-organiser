/**
 * PulseConnect - Utilities & Helper Functions (utils.js)
 * 
 * Group Member Responsibility: Shared Infrastructure (All Members)
 * Provides UI toast notifications, accessible modal controller, data masking for privacy,
 * date/time calculation, form validation, and animated counters.
 */

const PulseUtils = (function () {
  'use strict';

  /**
   * Escape HTML to prevent XSS injection
   */
  function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    const div = document.createElement('div');
    div.textContent = String(str);
    return div.innerHTML;
  }

  /**
   * Generate human-readable unique identifier
   */
  function generateId(prefix = 'PC') {
    const year = new Date().getFullYear();
    const random = Math.floor(1000 + Math.random() * 9000);
    return `${prefix}-${year}-${random}`;
  }

  /**
   * Toast notification system
   * Displays non-blocking, accessible alerts with icon & auto-dismiss
   */
  function showToast(message, type = 'info', duration = 4000) {
    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      container.className = 'toast-container';
      container.setAttribute('aria-live', 'polite');
      document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    // Choose icon based on type
    let iconClass = 'fa-info-circle';
    if (type === 'success') iconClass = 'fa-check-circle';
    if (type === 'error' || type === 'critical') iconClass = 'fa-exclamation-circle';
    if (type === 'warning') iconClass = 'fa-triangle-exclamation';

    toast.innerHTML = `
      <div class="toast-icon"><i class="fa-solid ${iconClass}"></i></div>
      <div class="toast-message">${escapeHtml(message)}</div>
      <button class="toast-close" aria-label="Close Notification">&times;</button>
    `;

    container.appendChild(toast);

    // Trigger animation
    requestAnimationFrame(() => {
      toast.classList.add('toast-show');
    });

    const closeToast = () => {
      toast.classList.remove('toast-show');
      toast.classList.add('toast-hide');
      setTimeout(() => {
        if (toast.parentElement) toast.parentElement.removeChild(toast);
      }, 300);
    };

    toast.querySelector('.toast-close').addEventListener('click', closeToast);

    if (duration > 0) {
      setTimeout(closeToast, duration);
    }
  }

  /**
   * Modal Management (Accessible & Keyboard friendly)
   */
  function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (!modal) return;
    
    modal.classList.add('modal-active');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');

    // Focus on first input or close button
    const focusable = modal.querySelector('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
    if (focusable) focusable.focus();

    // Attach Esc listener
    const onKeydown = (e) => {
      if (e.key === 'Escape') {
        closeModal(modalId);
        window.removeEventListener('keydown', onKeydown);
      }
    };
    window.addEventListener('keydown', onKeydown);
    modal._escListener = onKeydown;
  }

  function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (!modal) return;

    modal.classList.remove('modal-active');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');

    if (modal._escListener) {
      window.removeEventListener('keydown', modal._escListener);
      delete modal._escListener;
    }
  }

  /**
   * Confirmation Dialog
   */
  function confirmDialog({ title, message, confirmText = 'Confirm', cancelText = 'Cancel', isDangerous = false, onConfirm, onCancel }) {
    let confirmModal = document.getElementById('confirmation-modal');
    if (!confirmModal) {
      confirmModal = document.createElement('div');
      confirmModal.id = 'confirmation-modal';
      confirmModal.className = 'modal-backdrop';
      confirmModal.innerHTML = `
        <div class="modal-dialog modal-sm" role="dialog" aria-modal="true">
          <div class="modal-header">
            <h3 class="modal-title" id="confirm-dialog-title">Confirm Action</h3>
            <button class="modal-close-btn" id="confirm-dialog-close">&times;</button>
          </div>
          <div class="modal-body">
            <p id="confirm-dialog-msg"></p>
          </div>
          <div class="modal-footer">
            <button class="btn btn-outline" id="confirm-dialog-cancel">Cancel</button>
            <button class="btn btn-primary" id="confirm-dialog-ok">Confirm</button>
          </div>
        </div>
      `;
      document.body.appendChild(confirmModal);

      confirmModal.querySelector('#confirm-dialog-close').addEventListener('click', () => {
        closeModal('confirmation-modal');
        if (confirmModal._onCancel) confirmModal._onCancel();
      });
      confirmModal.querySelector('#confirm-dialog-cancel').addEventListener('click', () => {
        closeModal('confirmation-modal');
        if (confirmModal._onCancel) confirmModal._onCancel();
      });
      confirmModal.querySelector('#confirm-dialog-ok').addEventListener('click', () => {
        closeModal('confirmation-modal');
        if (confirmModal._onConfirm) confirmModal._onConfirm();
      });
    }

    document.getElementById('confirm-dialog-title').textContent = title || 'Confirm Action';
    document.getElementById('confirm-dialog-msg').textContent = message || 'Are you sure you wish to proceed?';
    
    const okBtn = document.getElementById('confirm-dialog-ok');
    okBtn.textContent = confirmText;
    okBtn.className = isDangerous ? 'btn btn-danger' : 'btn btn-primary';

    const cancelBtn = document.getElementById('confirm-dialog-cancel');
    cancelBtn.textContent = cancelText;

    confirmModal._onConfirm = onConfirm;
    confirmModal._onCancel = onCancel;

    openModal('confirmation-modal');
  }

  /**
   * Privacy Data Masking:
   * Masks phone numbers for public donor directory (e.g., "+91 98****3210")
   */
  function maskPhone(phone) {
    if (!phone) return 'Confidential';
    const clean = phone.replace(/\D/g, '');
    if (clean.length === 10) {
      return `+91 ${clean.slice(0, 2)}****${clean.slice(6)}`;
    }
    if (clean.length > 4) {
      return `${clean.slice(0, 2)}****${clean.slice(-2)}`;
    }
    return '***-****';
  }

  /**
   * Privacy Data Masking:
   * Masks email addresses for public donor directory (e.g., "a***v@example.com")
   */
  function maskEmail(email) {
    if (!email) return 'Confidential';
    const parts = email.split('@');
    if (parts.length !== 2) return 'Confidential';
    const name = parts[0];
    const domain = parts[1];
    if (name.length <= 2) {
      return `${name[0]}*@${domain}`;
    }
    return `${name[0]}${'*'.repeat(Math.min(name.length - 2, 4))}${name[name.length - 1]}@${domain}`;
  }

  /**
   * Form Validations
   */
  function isValidEmail(email) {
    if (!email) return false;
    const regex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return regex.test(String(email).trim());
  }

  function isValidIndianPhone(phone) {
    if (!phone) return false;
    const clean = String(phone).replace(/\D/g, '');
    // Standard 10-digit Indian mobile numbers start with 6, 7, 8, or 9
    return /^[6-9]\d{9}$/.test(clean);
  }

  function isValidPinCode(pin) {
    if (!pin) return false;
    const clean = String(pin).replace(/\D/g, '');
    return /^\d{6}$/.test(clean);
  }

  function isValidAge(age) {
    const num = parseInt(age, 10);
    return !isNaN(num) && num >= 18 && num <= 65;
  }

  function isValidWeight(weight) {
    const num = parseFloat(weight);
    return !isNaN(num) && num >= 50;
  }

  /**
   * Date & Time Utilities
   */
  function formatDate(dateInput) {
    if (!dateInput) return 'N/A';
    try {
      const d = new Date(dateInput);
      if (isNaN(d.getTime())) return dateInput;
      return d.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      });
    } catch (e) {
      return dateInput;
    }
  }

  function formatTime(timeInput) {
    if (!timeInput) return '';
    // If it's already "09:00 AM", return it
    if (timeInput.includes('AM') || timeInput.includes('PM')) return timeInput;
    
    // If "14:30" 24h format
    const parts = timeInput.split(':');
    if (parts.length >= 2) {
      let hours = parseInt(parts[0], 10);
      const minutes = parts[1];
      const ampm = hours >= 12 ? 'PM' : 'AM';
      hours = hours % 12 || 12;
      return `${hours}:${minutes} ${ampm}`;
    }
    return timeInput;
  }

  function isPastDate(dateString) {
    if (!dateString) return false;
    const target = new Date(dateString);
    target.setHours(0, 0, 0, 0);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return target < today;
  }

  function daysDifference(date1, date2) {
    const d1 = new Date(date1);
    const d2 = new Date(date2);
    const diffTime = Math.abs(d2 - d1);
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }

  function addDaysToDate(dateStr, days) {
    const d = new Date(dateStr);
    d.setDate(d.getDate() + days);
    return d.toISOString().split('T')[0];
  }

  /**
   * Animated Number Counter for Impact Dashboard
   */
  function animateCounter(element, target, duration = 1200) {
    if (!element) return;
    const start = 0;
    const startTime = performance.now();

    function updateCounter(currentTime) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // easeOutCubic curve
      const easeProgress = 1 - Math.pow(1 - progress, 3);
      const currentVal = Math.floor(start + (target - start) * easeProgress);

      element.textContent = currentVal.toLocaleString('en-IN');

      if (progress < 1) {
        requestAnimationFrame(updateCounter);
      } else {
        element.textContent = target.toLocaleString('en-IN');
      }
    }

    requestAnimationFrame(updateCounter);
  }

  /**
   * Debounce execution
   */
  function debounce(func, wait = 300) {
    let timeout;
    return function (...args) {
      clearTimeout(timeout);
      timeout = setTimeout(() => func.apply(this, args), wait);
    };
  }

  return {
    escapeHtml,
    generateId,
    showToast,
    openModal,
    closeModal,
    confirmDialog,
    maskPhone,
    maskEmail,
    isValidEmail,
    isValidIndianPhone,
    isValidPinCode,
    isValidAge,
    isValidWeight,
    formatDate,
    formatTime,
    isPastDate,
    daysDifference,
    addDaysToDate,
    animateCounter,
    debounce
  };
})();

window.PulseUtils = PulseUtils;
