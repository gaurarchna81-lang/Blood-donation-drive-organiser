/**
 * PulseConnect - Main Application Orchestrator & Integration (app.js)
 * 
 * Shared Team Responsibility:
 * Member 1 (UI/Nav), Member 2 (Camps/Bookings), Member 3 (Donors/Eligibility), Member 4 (Organizer/Emergency)
 * 
 * Orchestrates:
 * - Central boot & initialization of all 8 functional modules
 * - Dynamic Live Impact Dashboard statistics calculation & counter animations
 * - Light / Dark Theme toggle with persistent storage
 * - Mobile responsive drawer menu
 * - Sticky navigation with active scrollspy
 * - Back to Top floating button
 * - Global Modal listeners and dismiss handlers
 * - Central Database Administration: Reset Demo Data, Export JSON, Import JSON
 */

document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  console.log('[PulseConnect] Booting Community Blood Donation Drive Portal...');

  // 1. Initialize Storage and Settings
  PulseStorage.initStorage();
  initTheme();

  // 2. Initialize Feature Modules
  if (window.PulseCompatibility) PulseCompatibility.init();
  if (window.PulseEligibility) PulseEligibility.init();
  if (window.PulseDonors) PulseDonors.init();
  if (window.PulseDrives) PulseDrives.init();
  if (window.PulseBookings) PulseBookings.init();
  if (window.PulseOrganizer) PulseOrganizer.init();
  if (window.PulseInventory) PulseInventory.init();
  if (window.PulseSOS) PulseSOS.init();

  // 3. Update Impact Counters
  updateLiveImpactStats(true);

  // 4. Attach Global Event Listeners
  attachNavigationListeners();
  attachThemeToggleListener();
  attachBackToTopListener();
  attachModalDismissListeners();
  attachDataAdminListeners();
  attachGlobalStorageListener();

  console.log('[PulseConnect] All systems online and operational.');
});

/**
 * Update and animate Live Impact Dashboard statistics
 */
function updateLiveImpactStats(isInitial = false) {
  const metrics = PulseStorage.getLiveMetrics();

  const elDonors = document.getElementById('stat-total-donors');
  const elCamps = document.getElementById('stat-total-camps');
  const elAppointments = document.getElementById('stat-total-appointments');
  const elRequests = document.getElementById('stat-active-requests');
  const elUnits = document.getElementById('stat-total-units');
  const elHeroDonors = document.getElementById('hero-stat-donors');
  const elHeroCamps = document.getElementById('hero-stat-camps');

  if (isInitial && window.PulseUtils) {
    if (elDonors) PulseUtils.animateCounter(elDonors, metrics.totalDonors, 1000);
    if (elCamps) PulseUtils.animateCounter(elCamps, metrics.totalCamps, 1000);
    if (elAppointments) PulseUtils.animateCounter(elAppointments, metrics.successfulAppointments, 1000);
    if (elRequests) PulseUtils.animateCounter(elRequests, metrics.activeRequests, 1000);
    if (elUnits) PulseUtils.animateCounter(elUnits, metrics.totalInventoryUnits, 1000);
    if (elHeroDonors) PulseUtils.animateCounter(elHeroDonors, metrics.totalDonors, 1000);
    if (elHeroCamps) PulseUtils.animateCounter(elHeroCamps, metrics.totalCamps, 1000);
  } else {
    if (elDonors) elDonors.textContent = metrics.totalDonors;
    if (elCamps) elCamps.textContent = metrics.totalCamps;
    if (elAppointments) elAppointments.textContent = metrics.successfulAppointments;
    if (elRequests) elRequests.textContent = metrics.activeRequests;
    if (elUnits) elUnits.textContent = metrics.totalInventoryUnits;
    if (elHeroDonors) elHeroDonors.textContent = metrics.totalDonors;
    if (elHeroCamps) elHeroCamps.textContent = metrics.totalCamps;
  }
}

/**
 * Listen for storage change events to update live statistics across modules
 */
function attachGlobalStorageListener() {
  window.addEventListener('pulse_data_changed', (e) => {
    updateLiveImpactStats(false);
  });
}

/**
 * Dark / Light Theme Controller
 */
function initTheme() {
  const settings = PulseStorage.getSettings();
  const savedTheme = settings.theme || 'light';
  applyTheme(savedTheme);
}

function applyTheme(theme) {
  const isDark = theme === 'dark';
  document.body.classList.toggle('dark-theme', isDark);

  const toggleBtn = document.getElementById('theme-toggle-btn');
  const icon = toggleBtn ? toggleBtn.querySelector('i') : null;
  const label = document.getElementById('theme-toggle-label');

  if (icon) {
    icon.className = isDark ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
  }
  if (label) {
    label.textContent = isDark ? 'Light Mode' : 'Dark Mode';
  }

  PulseStorage.saveSettings({ theme: isDark ? 'dark' : 'light' });
}

function attachThemeToggleListener() {
  const toggleBtn = document.getElementById('theme-toggle-btn');
  if (!toggleBtn) return;

  toggleBtn.addEventListener('click', () => {
    const isDarkNow = document.body.classList.contains('dark-theme');
    applyTheme(isDarkNow ? 'light' : 'dark');
    PulseUtils.showToast(`Switched to ${isDarkNow ? 'Light' : 'Dark'} theme.`, 'info', 2000);
  });
}

/**
 * Mobile Navigation Menu & Smooth Scrolling & Scrollspy
 */
function attachNavigationListeners() {
  const hamburgerBtn = document.getElementById('mobile-nav-toggle');
  const mobileNav = document.getElementById('mobile-nav-menu');
  const navBackdrop = document.getElementById('mobile-nav-backdrop');
  const navLinks = document.querySelectorAll('.nav-link, .mobile-nav-link');

  // Toggle mobile drawer
  if (hamburgerBtn && mobileNav) {
    hamburgerBtn.addEventListener('click', () => {
      const isOpen = mobileNav.classList.contains('mobile-nav-open');
      if (isOpen) {
        closeMobileNav();
      } else {
        openMobileNav();
      }
    });
  }

  if (navBackdrop) {
    navBackdrop.addEventListener('click', closeMobileNav);
  }

  function openMobileNav() {
    if (mobileNav) mobileNav.classList.add('mobile-nav-open');
    if (navBackdrop) navBackdrop.classList.add('backdrop-active');
    if (hamburgerBtn) hamburgerBtn.setAttribute('aria-expanded', 'true');
    document.body.classList.add('mobile-nav-active');
  }

  function closeMobileNav() {
    if (mobileNav) mobileNav.classList.remove('mobile-nav-open');
    if (navBackdrop) navBackdrop.classList.remove('backdrop-active');
    if (hamburgerBtn) hamburgerBtn.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('mobile-nav-active');
  }

  // Close mobile drawer on link click and handle smooth scrolling
  navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (href && href.startsWith('#') && href.length > 1) {
        e.preventDefault();
        closeMobileNav();
        const targetElement = document.querySelector(href);
        if (targetElement) {
          const navHeight = document.querySelector('.main-navbar')?.offsetHeight || 70;
          const targetPosition = targetElement.getBoundingClientRect().top + window.pageYOffset - navHeight;
          window.scrollTo({
            top: targetPosition,
            behavior: 'smooth'
          });
        }
      }
    });
  });

  // Sticky Navbar shadow on scroll
  const navbar = document.querySelector('.main-navbar');
  window.addEventListener('scroll', () => {
    if (navbar) {
      if (window.scrollY > 20) {
        navbar.classList.add('navbar-scrolled');
      } else {
        navbar.classList.remove('navbar-scrolled');
      }
    }
  });

  // Scrollspy: highlight active section in navbar
  const sections = document.querySelectorAll('section[id]');
  window.addEventListener('scroll', PulseUtils.debounce(() => {
    const scrollPos = window.scrollY + 120;
    sections.forEach(section => {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      const id = section.getAttribute('id');

      if (scrollPos >= top && scrollPos < top + height) {
        document.querySelectorAll('.nav-link').forEach(link => {
          const linkHref = link.getAttribute('href');
          link.classList.toggle('active', linkHref === `#${id}`);
        });
      }
    });
  }, 100));
}

/**
 * Back to Top Floating Button
 */
function attachBackToTopListener() {
  const backToTopBtn = document.getElementById('back-to-top-btn');
  if (!backToTopBtn) return;

  window.addEventListener('scroll', () => {
    if (window.scrollY > 400) {
      backToTopBtn.classList.add('btn-visible');
    } else {
      backToTopBtn.classList.remove('btn-visible');
    }
  });

  backToTopBtn.addEventListener('click', () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  });
}

/**
 * Global Modal Dismiss Listeners (Buttons with [data-close-modal] and backdrop clicks)
 */
function attachModalDismissListeners() {
  document.addEventListener('click', (e) => {
    // Check if clicked close button
    const closeBtn = e.target.closest('[data-close-modal]');
    if (closeBtn) {
      const modalId = closeBtn.getAttribute('data-close-modal');
      PulseUtils.closeModal(modalId);
      return;
    }

    // Check if clicked directly on modal-backdrop (outside dialog)
    if (e.target.classList.contains('modal-backdrop')) {
      PulseUtils.closeModal(e.target.id);
    }
  });
}

/**
 * Central Database Administration Tools (Reset, Export, Import)
 */
function attachDataAdminListeners() {
  const resetBtn = document.getElementById('admin-btn-reset-data');
  const exportBtn = document.getElementById('admin-btn-export-json');
  const importInput = document.getElementById('admin-file-import-json');

  // Reset Demo Data
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      PulseUtils.confirmDialog({
        title: 'Reset All Demo Data',
        message: 'This will reset all donors, camps, appointments, emergency requests, and inventory to their original sample records. Any newly added records will be replaced. Continue?',
        confirmText: 'Reset Demo Data',
        isDangerous: true,
        onConfirm: () => {
          PulseStorage.resetDemoData();
          PulseUtils.showToast('All demo records successfully restored to default state.', 'success', 5000);
          updateLiveImpactStats(true);
        }
      });
    });
  }

  // Export Data as JSON
  if (exportBtn) {
    exportBtn.addEventListener('click', () => {
      const jsonStr = PulseStorage.exportDataAsJSON();
      const blob = new Blob([jsonStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
      a.href = url;
      a.download = `pulseconnect_backup_${timestamp}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      PulseUtils.showToast('Full PulseConnect database exported as JSON file.', 'success');
    });
  }

  // Import Data from JSON
  if (importInput) {
    importInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (event) => {
        const content = event.target.result;
        const result = PulseStorage.importDataFromJSON(content);
        if (result.success) {
          PulseUtils.showToast('PulseConnect database successfully imported!', 'success', 5000);
          updateLiveImpactStats(true);
        } else {
          PulseUtils.showToast(`Import failed: ${result.error}`, 'error');
        }
        importInput.value = ''; // Reset input
      };
      reader.readAsText(file);
    });
  }
}
