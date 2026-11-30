/**
 * PulseConnect - Donor Registration & Public Directory (donors.js)
 * 
 * Group Member Responsibility: Member 3 (Donor Registration & Eligibility)
 * 
 * Implements:
 * - Donor registration with real-time field validation
 * - Prevention of duplicate email or phone registrations
 * - localStorage persistence via PulseStorage
 * - Searchable and filterable Registered Donor Directory
 * - Privacy protection with masked emails and phone numbers
 * - Simulated donor contact modal for academic demo
 * - Ability to toggle availability status and edit/delete records
 */

const PulseDonors = (function () {
  'use strict';

  let currentSearch = '';
  let currentBloodFilter = 'all';
  let currentStatusFilter = 'all';
  let currentCityFilter = 'all';

  /**
   * Initialize module
   */
  function init() {
    renderDonorDirectory();
    populateCityDropdown();
    attachRegistrationFormListener();
    attachFilterListeners();
    attachStorageListener();
  }

  /**
   * Listen for central storage updates
   */
  function attachStorageListener() {
    window.addEventListener('pulse_data_changed', (e) => {
      if (e.detail.key === PulseStorage.KEYS.DONORS || e.detail.key === 'all') {
        renderDonorDirectory();
        populateCityDropdown();
      }
    });
  }

  /**
   * Attach registration form submission handler
   */
  function attachRegistrationFormListener() {
    const form = document.getElementById('donor-registration-form');
    if (!form) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      handleRegistrationSubmit(form);
    });
  }

  /**
   * Handle donor form validation & persistence
   */
  function handleRegistrationSubmit(form) {
    const fullName = form['name']?.value?.trim();
    const email = form['email']?.value?.trim().toLowerCase();
    const phone = form['phone']?.value?.trim().replace(/\D/g, '');
    const age = parseInt(form['age']?.value, 10);
    const gender = form['gender']?.value || 'Prefer not to say';
    const bloodGroup = form['bloodGroup']?.value;
    const city = form['city']?.value?.trim();
    const pinCode = form['pinCode']?.value?.trim().replace(/\D/g, '');
    const weight = parseFloat(form['weight']?.value);
    const lastDonationDate = form['lastDonationDate']?.value || null;
    const availabilityStatus = form['availabilityStatus']?.value || 'Available';

    // 1. Validate Required Fields
    if (!fullName || !email || !phone || !bloodGroup || !city || !pinCode || isNaN(age) || isNaN(weight)) {
      PulseUtils.showToast('Please fill in all required registration fields.', 'error');
      return;
    }

    // 2. Validate Email format
    if (!PulseUtils.isValidEmail(email)) {
      PulseUtils.showToast('Please enter a valid email address (e.g., name@example.com).', 'error');
      form['email']?.focus();
      return;
    }

    // 3. Validate Indian phone format (10 digits starting with 6-9)
    if (!PulseUtils.isValidIndianPhone(phone)) {
      PulseUtils.showToast('Please enter a valid 10-digit Indian phone number (starting with 6-9).', 'error');
      form['phone']?.focus();
      return;
    }

    // 4. Validate Age (18 to 65)
    if (!PulseUtils.isValidAge(age)) {
      PulseUtils.showToast('Donors must be between 18 and 65 years of age.', 'error');
      form['age']?.focus();
      return;
    }

    // 5. Validate Weight (>= 50 kg)
    if (!PulseUtils.isValidWeight(weight)) {
      PulseUtils.showToast('Donors must weigh at least 50 kg for whole blood donation.', 'error');
      form['weight']?.focus();
      return;
    }

    // 6. Validate PIN Code (6 digits)
    if (!PulseUtils.isValidPinCode(pinCode)) {
      PulseUtils.showToast('Please enter a valid 6-digit postal PIN code.', 'error');
      form['pinCode']?.focus();
      return;
    }

    // 7. Check for duplicate registration (Email or Phone)
    const existing = PulseStorage.findDonorByEmailOrPhone(email, phone);
    if (existing) {
      PulseUtils.showToast('A registered donor already exists with this email address or phone number.', 'warning');
      return;
    }

    // 8. Construct new donor record
    const newDonor = {
      id: PulseUtils.generateId('DNR'),
      name: fullName,
      email: email,
      phone: phone,
      age: age,
      gender: gender,
      bloodGroup: bloodGroup,
      city: city,
      pinCode: pinCode,
      weight: weight,
      lastDonationDate: lastDonationDate,
      availabilityStatus: availabilityStatus,
      registeredAt: new Date().toISOString()
    };

    // Save to localStorage
    const saved = PulseStorage.saveDonor(newDonor);
    if (saved) {
      form.reset();
      PulseUtils.showToast(`Congratulations ${fullName}! You have successfully registered as a donor with ID: ${newDonor.id}.`, 'success', 5000);

      // Scroll to registered directory
      const directorySection = document.getElementById('donors-directory');
      if (directorySection) {
        directorySection.scrollIntoView({ behavior: 'smooth' });
      }
    } else {
      PulseUtils.showToast('Failed to save donor information. Please check browser storage permissions.', 'error');
    }
  }

  /**
   * Attach directory filter listeners
   */
  function attachFilterListeners() {
    const searchInput = document.getElementById('donor-search-input');
    const bloodFilter = document.getElementById('donor-filter-blood');
    const statusFilter = document.getElementById('donor-filter-status');
    const cityFilter = document.getElementById('donor-filter-city');
    const resetFilterBtn = document.getElementById('donor-filter-reset');

    if (searchInput) {
      searchInput.addEventListener('input', PulseUtils.debounce((e) => {
        currentSearch = e.target.value.trim().toLowerCase();
        renderDonorDirectory();
      }, 250));
    }

    if (bloodFilter) {
      bloodFilter.addEventListener('change', (e) => {
        currentBloodFilter = e.target.value;
        renderDonorDirectory();
      });
    }

    if (statusFilter) {
      statusFilter.addEventListener('change', (e) => {
        currentStatusFilter = e.target.value;
        renderDonorDirectory();
      });
    }

    if (cityFilter) {
      cityFilter.addEventListener('change', (e) => {
        currentCityFilter = e.target.value;
        renderDonorDirectory();
      });
    }

    if (resetFilterBtn) {
      resetFilterBtn.addEventListener('click', () => {
        currentSearch = '';
        currentBloodFilter = 'all';
        currentStatusFilter = 'all';
        currentCityFilter = 'all';

        if (searchInput) searchInput.value = '';
        if (bloodFilter) bloodFilter.value = 'all';
        if (statusFilter) statusFilter.value = 'all';
        if (cityFilter) cityFilter.value = 'all';

        renderDonorDirectory();
      });
    }
  }

  /**
   * Populate unique cities in filter dropdown
   */
  function populateCityDropdown() {
    const cityFilter = document.getElementById('donor-filter-city');
    if (!cityFilter) return;

    const donors = PulseStorage.getDonors();
    const cities = Array.from(new Set(donors.map(d => d.city).filter(Boolean))).sort();

    const previousVal = cityFilter.value;
    cityFilter.innerHTML = '<option value="all">All Cities</option>' +
      cities.map(c => `<option value="${PulseUtils.escapeHtml(c)}">${PulseUtils.escapeHtml(c)}</option>`).join('');

    if (cities.includes(previousVal)) {
      cityFilter.value = previousVal;
    }
  }

  /**
   * Filter donors according to active filters
   */
  function getFilteredDonors() {
    const donors = PulseStorage.getDonors();

    return donors.filter(d => {
      // 1. Search (Name, City, PIN)
      if (currentSearch) {
        const matchName = d.name.toLowerCase().includes(currentSearch);
        const matchCity = d.city.toLowerCase().includes(currentSearch);
        const matchPin = (d.pinCode || '').includes(currentSearch);
        if (!matchName && !matchCity && !matchPin) return false;
      }

      // 2. Blood group filter
      if (currentBloodFilter !== 'all' && d.bloodGroup !== currentBloodFilter) {
        return false;
      }

      // 3. Status filter
      if (currentStatusFilter !== 'all' && d.availabilityStatus !== currentStatusFilter) {
        return false;
      }

      // 4. City filter
      if (currentCityFilter !== 'all' && d.city.toLowerCase() !== currentCityFilter.toLowerCase()) {
        return false;
      }

      return true;
    });
  }

  /**
   * Render registered donor directory table with privacy safeguards
   */
  function renderDonorDirectory() {
    const tbody = document.getElementById('donor-table-body');
    const countBadge = document.getElementById('donor-count-badge');
    const emptyState = document.getElementById('donor-empty-state');

    if (!tbody) return;

    const filtered = getFilteredDonors();

    if (countBadge) {
      countBadge.textContent = `${filtered.length} Donors Found`;
    }

    if (filtered.length === 0) {
      tbody.innerHTML = '';
      if (emptyState) emptyState.style.display = 'block';
      return;
    }

    if (emptyState) emptyState.style.display = 'none';

    tbody.innerHTML = filtered.map(d => {
      // Privacy masking: public directory protects identity
      const maskedPhone = PulseUtils.maskPhone(d.phone);
      const maskedEmail = PulseUtils.maskEmail(d.email);

      let statusBadgeClass = 'badge-success';
      if (d.availabilityStatus === 'Busy') statusBadgeClass = 'badge-warning';
      if (d.availabilityStatus === 'Recently Donated') statusBadgeClass = 'badge-secondary';

      return `
        <tr>
          <td>
            <div class="d-flex align-items-center">
              <div class="donor-avatar me-2">${d.name.charAt(0).toUpperCase()}</div>
              <div>
                <strong class="donor-name">${PulseUtils.escapeHtml(d.name)}</strong>
                <div class="text-xs text-muted">${d.gender || 'N/A'}, ${d.age} yrs</div>
              </div>
            </div>
          </td>
          <td>
            <span class="blood-badge blood-badge-${d.bloodGroup.replace('+', 'pos').replace('-', 'neg')}">
              ${d.bloodGroup}
            </span>
          </td>
          <td>
            <div>${PulseUtils.escapeHtml(d.city)}</div>
            <div class="text-xs text-muted">PIN: ${PulseUtils.escapeHtml(d.pinCode)}</div>
          </td>
          <td>
            <div class="privacy-masked-info" title="Masked for privacy in public demo">
              <div><i class="fa-solid fa-phone me-1 text-muted text-xs"></i>${maskedPhone}</div>
              <div class="text-xs"><i class="fa-solid fa-envelope me-1 text-muted"></i>${maskedEmail}</div>
            </div>
          </td>
          <td>
            <span class="badge ${statusBadgeClass}">${d.availabilityStatus}</span>
            ${d.lastDonationDate ? `<div class="text-xs text-muted mt-1">Last: ${PulseUtils.formatDate(d.lastDonationDate)}</div>` : '<div class="text-xs text-muted mt-1">First-time</div>'}
          </td>
          <td>
            <div class="action-btn-group">
              <button type="button" class="btn btn-xs btn-primary" 
                      onclick="PulseDonors.openSimulatedContactModal('${d.id}')"
                      title="Simulate SMS/Email Alert (Academic Demo)">
                <i class="fa-solid fa-paper-plane me-1"></i> Contact
              </button>
              <button type="button" class="btn btn-xs btn-outline" 
                      onclick="PulseDonors.toggleAvailability('${d.id}')"
                      title="Toggle availability status">
                <i class="fa-solid fa-arrows-rotate"></i>
              </button>
              <button type="button" class="btn btn-xs btn-outline-danger" 
                      onclick="PulseDonors.confirmDelete('${d.id}')"
                      title="Delete demo donor record">
                <i class="fa-solid fa-trash-can"></i>
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join('');
  }

  /**
   * Toggle donor availability status
   */
  function toggleAvailability(donorId) {
    const donor = PulseStorage.getDonorById(donorId);
    if (!donor) return;

    const statuses = ['Available', 'Busy', 'Recently Donated'];
    const nextIndex = (statuses.indexOf(donor.availabilityStatus) + 1) % statuses.length;
    donor.availabilityStatus = statuses[nextIndex];

    PulseStorage.saveDonor(donor);
    PulseUtils.showToast(`Updated ${donor.name}'s status to "${donor.availabilityStatus}".`, 'info');
  }

  /**
   * Confirm and delete demo donor record
   */
  function confirmDelete(donorId) {
    const donor = PulseStorage.getDonorById(donorId);
    if (!donor) return;

    PulseUtils.confirmDialog({
      title: 'Delete Donor Record',
      message: `Are you sure you want to remove ${donor.name} (${donor.bloodGroup}) from the demo donor directory?`,
      confirmText: 'Delete Record',
      isDangerous: true,
      onConfirm: () => {
        PulseStorage.deleteDonor(donorId);
        PulseUtils.showToast(`Donor record ${donor.name} removed.`, 'info');
      }
    });
  }

  /**
   * Open simulated donor contact modal (protecting actual credentials)
   */
  function openSimulatedContactModal(donorId) {
    const donor = PulseStorage.getDonorById(donorId);
    if (!donor) return;

    const modal = document.getElementById('simulated-contact-modal');
    if (!modal) return;

    document.getElementById('sim-contact-donor-name').textContent = donor.name;
    document.getElementById('sim-contact-donor-blood').textContent = donor.bloodGroup;
    document.getElementById('sim-contact-donor-city').textContent = `${donor.city} (PIN: ${donor.pinCode})`;
    document.getElementById('sim-contact-donor-masked').textContent = PulseUtils.maskPhone(donor.phone);
    document.getElementById('sim-contact-input-donor-id').value = donor.id;

    // Reset simulation message
    document.getElementById('sim-contact-message').value = 
      `Hello ${donor.name}, PulseConnect has identified a vital need for ${donor.bloodGroup} blood in your city (${donor.city}). If you are currently healthy and available to donate, please check nearby camps or reply to this emergency alert. Thank you for being a lifesaver!`;

    PulseUtils.openModal('simulated-contact-modal');
  }

  /**
   * Send simulated alert (Academic demo requirement)
   */
  function sendSimulatedContact() {
    const donorId = document.getElementById('sim-contact-input-donor-id').value;
    const channel = document.getElementById('sim-contact-channel').value;
    const donor = PulseStorage.getDonorById(donorId);

    if (!donor) return;

    PulseUtils.closeModal('simulated-contact-modal');
    PulseUtils.showToast(`[SIMULATION]: Simulated ${channel.toUpperCase()} dispatch sent to ${donor.name} (${PulseUtils.maskPhone(donor.phone)}). No real communication dispatched.`, 'success', 6000);
  }

  return {
    init,
    renderDonorDirectory,
    toggleAvailability,
    confirmDelete,
    openSimulatedContactModal,
    sendSimulatedContact
  };
})();

window.PulseDonors = PulseDonors;
