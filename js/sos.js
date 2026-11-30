/**
 * PulseConnect - Emergency SOS Blood Request System (sos.js)
 * 
 * Group Member Responsibility: Member 4 (Organizer & Emergency Management)
 * 
 * Implements:
 * - Live Emergency SOS Board for immediate patient needs
 * - High-priority visual alert ticker with active critical cases
 * - Urgent SOS posting form with medical validation
 * - Dynamic filtering by blood group, city search, and urgency sorting
 * - "Find Compatible Donors" intelligent matcher:
 *     * Cross-references RBC compatibility (who can safely donate to recipient)
 *     * Matches recipient location / city
 *     * Verifies donor "Available" status
 *     * Provides simulated emergency alert dispatch without exposing contact details
 * - Status updates (Pending -> Donor Found -> Fulfilled -> Closed)
 * - Emergency & medical verification disclaimers
 */

const PulseSOS = (function () {
  'use strict';

  let currentSearchCity = '';
  let currentBloodFilter = 'all';
  let currentUrgencyFilter = 'all';
  let currentStatusFilter = 'all';

  /**
   * Initialize module
   */
  function init() {
    renderSOSBoard();
    renderEmergencyTicker();
    attachSOSFormListener();
    attachFilterListeners();
    attachStorageListener();
  }

  /**
   * Listen for Central Storage events
   */
  function attachStorageListener() {
    window.addEventListener('pulse_data_changed', (e) => {
      if (e.detail.key === PulseStorage.KEYS.REQUESTS || e.detail.key === 'all') {
        renderSOSBoard();
        renderEmergencyTicker();
      }
    });
  }

  /**
   * Render scrolling / animated emergency ticker for active urgent needs
   */
  function renderEmergencyTicker() {
    const tickerContainer = document.getElementById('sos-ticker-content');
    const tickerWrap = document.getElementById('sos-alert-ticker');
    if (!tickerContainer) return;

    const requests = PulseStorage.getRequests();
    const activeRequests = requests.filter(r => r.status === 'Pending' || r.status === 'Donor Found');

    if (activeRequests.length === 0) {
      tickerContainer.innerHTML = '<span class="ticker-item"><i class="fa-solid fa-heart-circle-check text-success me-2"></i> No active emergency shortages at this moment. All hospital reserves are currently stable.</span>';
      return;
    }

    tickerContainer.innerHTML = activeRequests.map(r => `
      <div class="ticker-item">
        <span class="ticker-urgency-badge urgency-${r.urgency.toLowerCase()}">${r.urgency}</span>
        <strong>Need ${r.unitsRequired} Units of ${r.bloodGroup}</strong> at ${PulseUtils.escapeHtml(r.hospitalName)}, ${PulseUtils.escapeHtml(r.city)} 
        <span class="text-xs text-muted">(${r.id})</span>
        <button type="button" class="btn btn-xs btn-outline-danger ms-2" onclick="PulseSOS.findMatchingDonors('${r.id}')">
          <i class="fa-solid fa-magnifying-glass me-1"></i> Match Donors
        </button>
      </div>
    `).join('&bull;');
  }

  /**
   * Attach SOS post request form listener
   */
  function attachSOSFormListener() {
    const form = document.getElementById('sos-request-form');
    if (!form) return;

    // Minimum date is today
    const dateInput = form['requiredByDate'];
    if (dateInput) {
      dateInput.min = new Date().toISOString().split('T')[0];
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      handleSOSSubmit(form);
    });
  }

  /**
   * Handle emergency request submission
   */
  function handleSOSSubmit(form) {
    const patientName = form['patientName']?.value?.trim();
    const bloodGroup = form['bloodGroup']?.value;
    const unitsRequired = parseInt(form['unitsRequired']?.value, 10);
    const hospitalName = form['hospitalName']?.value?.trim();
    const city = form['city']?.value?.trim();
    const pinCode = form['pinCode']?.value?.trim().replace(/\D/g, '');
    const requiredByDate = form['requiredByDate']?.value;
    const urgency = form['urgency']?.value || 'High';
    const contactPerson = form['contactPerson']?.value?.trim();
    const contactPhone = form['contactPhone']?.value?.trim().replace(/\D/g, '');
    const notes = form['notes']?.value?.trim();

    // 1. Validate required fields
    if (!patientName || !bloodGroup || !unitsRequired || !hospitalName || !city || !pinCode || !requiredByDate || !contactPerson || !contactPhone) {
      PulseUtils.showToast('Please fill out all required emergency request details.', 'error');
      return;
    }

    // 2. Validate phone
    if (!PulseUtils.isValidIndianPhone(contactPhone)) {
      PulseUtils.showToast('Please provide a valid 10-digit Indian contact phone number.', 'error');
      return;
    }

    // 3. Validate units
    if (isNaN(unitsRequired) || unitsRequired <= 0) {
      PulseUtils.showToast('Required units must be at least 1.', 'error');
      return;
    }

    // 4. Construct SOS Request
    const sosId = PulseUtils.generateId('SOS');
    const newRequest = {
      id: sosId,
      patientName: patientName,
      bloodGroup: bloodGroup,
      unitsRequired: unitsRequired,
      hospitalName: hospitalName,
      city: city,
      pinCode: pinCode,
      requiredByDate: requiredByDate,
      urgency: urgency,
      contactPerson: contactPerson,
      contactPhone: contactPhone,
      status: 'Pending',
      createdAt: new Date().toISOString(),
      notes: notes || 'Urgent transfusion request submitted via PulseConnect Emergency SOS portal.'
    };

    const saved = PulseStorage.saveRequest(newRequest);
    if (saved) {
      form.reset();
      PulseUtils.closeModal('sos-request-modal');
      PulseUtils.showToast(`Emergency request ${sosId} posted to the SOS board.`, 'critical', 6000);
      renderSOSBoard();
      renderEmergencyTicker();

      // Trigger automatic compatibility match modal for immediate review
      setTimeout(() => {
        findMatchingDonors(sosId);
      }, 500);
    } else {
      PulseUtils.showToast('Failed to post emergency request.', 'error');
    }
  }

  /**
   * Filter SOS requests
   */
  function getFilteredRequests() {
    const requests = PulseStorage.getRequests();

    return requests.filter(r => {
      // 1. City Search
      if (currentSearchCity) {
        const matchCity = (r.city || '').toLowerCase().includes(currentSearchCity);
        const matchHospital = (r.hospitalName || '').toLowerCase().includes(currentSearchCity);
        if (!matchCity && !matchHospital) return false;
      }

      // 2. Blood Group Filter
      if (currentBloodFilter !== 'all' && r.bloodGroup !== currentBloodFilter) {
        return false;
      }

      // 3. Urgency Filter
      if (currentUrgencyFilter !== 'all' && r.urgency !== currentUrgencyFilter) {
        return false;
      }

      // 4. Status Filter
      if (currentStatusFilter !== 'all' && r.status !== currentStatusFilter) {
        return false;
      }

      return true;
    });
  }

  /**
   * Attach filter listeners for SOS Board
   */
  function attachFilterListeners() {
    const searchInput = document.getElementById('sos-search-city');
    const bloodFilter = document.getElementById('sos-filter-blood');
    const urgencyFilter = document.getElementById('sos-filter-urgency');
    const statusFilter = document.getElementById('sos-filter-status');
    const resetBtn = document.getElementById('sos-filter-reset');

    if (searchInput) {
      searchInput.addEventListener('input', PulseUtils.debounce((e) => {
        currentSearchCity = e.target.value.trim().toLowerCase();
        renderSOSBoard();
      }, 250));
    }

    if (bloodFilter) {
      bloodFilter.addEventListener('change', (e) => {
        currentBloodFilter = e.target.value;
        renderSOSBoard();
      });
    }

    if (urgencyFilter) {
      urgencyFilter.addEventListener('change', (e) => {
        currentUrgencyFilter = e.target.value;
        renderSOSBoard();
      });
    }

    if (statusFilter) {
      statusFilter.addEventListener('change', (e) => {
        currentStatusFilter = e.target.value;
        renderSOSBoard();
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        currentSearchCity = '';
        currentBloodFilter = 'all';
        currentUrgencyFilter = 'all';
        currentStatusFilter = 'all';

        if (searchInput) searchInput.value = '';
        if (bloodFilter) bloodFilter.value = 'all';
        if (urgencyFilter) urgencyFilter.value = 'all';
        if (statusFilter) statusFilter.value = 'all';

        renderSOSBoard();
      });
    }
  }

  /**
   * Render SOS Request Cards
   */
  function renderSOSBoard() {
    const container = document.getElementById('sos-cards-container');
    const countBadge = document.getElementById('sos-count-badge');
    const emptyState = document.getElementById('sos-empty-state');
    if (!container) return;

    const requests = getFilteredRequests();

    if (countBadge) {
      countBadge.textContent = `${requests.length} SOS Requests`;
    }

    if (requests.length === 0) {
      container.innerHTML = '';
      if (emptyState) emptyState.style.display = 'block';
      return;
    }

    if (emptyState) emptyState.style.display = 'none';

    container.innerHTML = requests.map(r => {
      const isCritical = r.urgency === 'Critical';
      const isPending = r.status === 'Pending';

      let statusBadgeClass = 'badge-danger';
      if (r.status === 'Donor Found') statusBadgeClass = 'badge-warning';
      if (r.status === 'Fulfilled') statusBadgeClass = 'badge-success';
      if (r.status === 'Closed') statusBadgeClass = 'badge-secondary';

      return `
        <div class="sos-card ${isCritical && isPending ? 'sos-critical-active' : ''} animate-fade">
          <div class="sos-card-header">
            <div class="d-flex align-items-center">
              <span class="sos-blood-circle me-2">${r.bloodGroup}</span>
              <div>
                <h4 class="sos-patient-title">${PulseUtils.escapeHtml(r.patientName)}</h4>
                <div class="text-xs text-muted">ID: ${r.id} &bull; Posted: ${PulseUtils.formatDate(r.createdAt)}</div>
              </div>
            </div>
            <div class="d-flex flex-column align-items-end">
              <span class="urgency-pill urgency-${r.urgency.toLowerCase()} mb-1">
                <i class="fa-solid fa-triangle-exclamation me-1"></i> ${r.urgency}
              </span>
              <span class="badge ${statusBadgeClass}">${r.status}</span>
            </div>
          </div>

          <div class="sos-card-body">
            <div class="sos-details-grid">
              <div>
                <span class="text-xs text-muted">Units Required</span>
                <p class="font-bold text-danger mb-0">${r.unitsRequired} Units</p>
              </div>
              <div>
                <span class="text-xs text-muted">Required By</span>
                <p class="font-semibold mb-0">${PulseUtils.formatDate(r.requiredByDate)}</p>
              </div>
              <div class="grid-col-full">
                <span class="text-xs text-muted">Hospital & Location</span>
                <p class="text-sm font-semibold mb-0">
                  <i class="fa-solid fa-hospital text-primary me-1"></i> ${PulseUtils.escapeHtml(r.hospitalName)}, ${PulseUtils.escapeHtml(r.city)} (${r.pinCode})
                </p>
              </div>
              <div class="grid-col-full">
                <span class="text-xs text-muted">Clinical Context</span>
                <p class="text-sm text-muted mb-0">${PulseUtils.escapeHtml(r.notes || 'No additional details specified.')}</p>
              </div>
              <div class="grid-col-full privacy-masked-info">
                <i class="fa-solid fa-shield-halved text-xs text-muted me-1"></i>
                <span class="text-xs text-muted">Contact Person: ${PulseUtils.escapeHtml(r.contactPerson)} (${PulseUtils.maskPhone(r.contactPhone)})</span>
              </div>
            </div>
          </div>

          <div class="sos-card-footer">
            <button type="button" class="btn btn-primary btn-sm" 
                    onclick="PulseSOS.findMatchingDonors('${r.id}')">
              <i class="fa-solid fa-users-viewfinder me-1"></i> Find Compatible Donors
            </button>
            <div class="dropdown-inline">
              <button type="button" class="btn btn-outline btn-sm" 
                      onclick="PulseSOS.openStatusMenu('${r.id}')">
                <i class="fa-solid fa-pen-to-square me-1"></i> Update Status
              </button>
            </div>
            <button type="button" class="btn btn-outline-danger btn-sm" 
                    onclick="PulseSOS.confirmDelete('${r.id}')"
                    title="Delete Request">
              <i class="fa-solid fa-trash-can"></i>
            </button>
          </div>
        </div>
      `;
    }).join('');
  }

  /**
   * "Find Compatible Donors" matcher algorithm:
   * Cross-references biological compatibility (who can donate RBCs to this recipient blood group),
   * matches registered donors in the same city,
   * checks if donor is 'Available',
   * and displays them in a secure demo modal.
   */
  function findMatchingDonors(requestId) {
    const request = PulseStorage.getRequestById(requestId);
    if (!request) return;

    const modal = document.getElementById('compatible-donors-modal');
    if (!modal) return;

    // Get compatibility rules
    const recipientGroup = request.bloodGroup;
    const compatData = PulseCompatibility.BLOOD_DATA[recipientGroup];
    const compatibleDonorGroups = compatData ? compatData.canReceiveFrom : [recipientGroup];

    // Query registered donors
    const allDonors = PulseStorage.getDonors();

    // Matching criteria:
    // 1. Blood group can be received by this patient
    // 2. City matches (case-insensitive) OR nearby
    // 3. Availability is 'Available'
    const matchedDonors = allDonors.filter(d => {
      const isCompatGroup = compatibleDonorGroups.includes(d.bloodGroup);
      const isCityMatch = (d.city || '').toLowerCase() === (request.city || '').toLowerCase();
      const isAvailable = d.availabilityStatus === 'Available';
      return isCompatGroup && isCityMatch && isAvailable;
    });

    // Populate modal headers
    document.getElementById('match-modal-req-id').textContent = request.id;
    document.getElementById('match-modal-patient').textContent = `${request.patientName} (${recipientGroup})`;
    document.getElementById('match-modal-hospital').textContent = `${request.hospitalName}, ${request.city}`;
    document.getElementById('match-modal-compat-types').textContent = compatibleDonorGroups.join(', ');

    const resultsContainer = document.getElementById('match-modal-results');
    if (!resultsContainer) return;

    if (matchedDonors.length === 0) {
      resultsContainer.innerHTML = `
        <div class="empty-state-card text-center py-4">
          <div class="empty-icon text-warning mb-2"><i class="fa-solid fa-triangle-exclamation fa-2x"></i></div>
          <h4>No Direct City Match Found</h4>
          <p class="text-muted text-sm max-w-md mx-auto">
            No donors in <strong>${PulseUtils.escapeHtml(request.city)}</strong> with compatible blood types (${compatibleDonorGroups.join(', ')}) are currently listed as "Available".
          </p>
          <div class="mt-3">
            <button type="button" class="btn btn-outline btn-sm" onclick="PulseSOS.expandMatchingRadius('${request.id}')">
              <i class="fa-solid fa-earth-asia me-1"></i> Search All Cities
            </button>
          </div>
        </div>
      `;
    } else {
      resultsContainer.innerHTML = `
        <div class="match-summary-pill mb-3">
          <i class="fa-solid fa-circle-check text-success me-2"></i>
          Found <strong>${matchedDonors.length}</strong> compatible, available donor(s) in <strong>${PulseUtils.escapeHtml(request.city)}</strong>.
        </div>
        <div class="table-responsive">
          <table class="table">
            <thead>
              <tr>
                <th>Donor Name</th>
                <th>Blood Type</th>
                <th>City & PIN</th>
                <th>Contact Details</th>
                <th>Action (Demo)</th>
              </tr>
            </thead>
            <tbody>
              ${matchedDonors.map(d => `
                <tr>
                  <td>
                    <strong>${PulseUtils.escapeHtml(d.name)}</strong>
                    <div class="text-xs text-muted">${d.age} yrs &bull; ${d.gender}</div>
                  </td>
                  <td>
                    <span class="blood-badge blood-badge-${d.bloodGroup.replace('+', 'pos').replace('-', 'neg')}">
                      ${d.bloodGroup}
                    </span>
                  </td>
                  <td>
                    <div>${PulseUtils.escapeHtml(d.city)}</div>
                    <div class="text-xs text-muted">${PulseUtils.escapeHtml(d.pinCode)}</div>
                  </td>
                  <td>
                    <div class="privacy-masked-info">
                      <div>${PulseUtils.maskPhone(d.phone)}</div>
                      <div class="text-xs">${PulseUtils.maskEmail(d.email)}</div>
                    </div>
                  </td>
                  <td>
                    <button type="button" class="btn btn-xs btn-primary" 
                            onclick="PulseSOS.simulateSOSDispatch('${request.id}', '${d.id}')">
                      <i class="fa-solid fa-bullhorn me-1"></i> Send SOS Alert
                    </button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;
    }

    PulseUtils.openModal('compatible-donors-modal');
  }

  /**
   * Search all cities if local city has no match
   */
  function expandMatchingRadius(requestId) {
    const request = PulseStorage.getRequestById(requestId);
    if (!request) return;

    const recipientGroup = request.bloodGroup;
    const compatData = PulseCompatibility.BLOOD_DATA[recipientGroup];
    const compatibleDonorGroups = compatData ? compatData.canReceiveFrom : [recipientGroup];

    const allDonors = PulseStorage.getDonors();
    const matchedDonors = allDonors.filter(d => compatibleDonorGroups.includes(d.bloodGroup) && d.availabilityStatus === 'Available');

    const resultsContainer = document.getElementById('match-modal-results');
    if (!resultsContainer) return;

    resultsContainer.innerHTML = `
      <div class="match-summary-pill mb-3">
        <i class="fa-solid fa-earth-asia text-primary me-2"></i>
        Found <strong>${matchedDonors.length}</strong> compatible donor(s) across all registered regions.
      </div>
      <div class="table-responsive">
        <table class="table">
          <thead>
            <tr>
              <th>Donor</th>
              <th>Blood</th>
              <th>City</th>
              <th>Contact (Masked)</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            ${matchedDonors.map(d => `
              <tr>
                <td><strong>${PulseUtils.escapeHtml(d.name)}</strong></td>
                <td><span class="blood-badge blood-badge-${d.bloodGroup.replace('+', 'pos').replace('-', 'neg')}">${d.bloodGroup}</span></td>
                <td>${PulseUtils.escapeHtml(d.city)}</td>
                <td>${PulseUtils.maskPhone(d.phone)}</td>
                <td>
                  <button type="button" class="btn btn-xs btn-primary" onclick="PulseSOS.simulateSOSDispatch('${request.id}', '${d.id}')">
                    <i class="fa-solid fa-bullhorn me-1"></i> Send Alert
                  </button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  /**
   * Simulate SOS alert dispatch to donor
   */
  function simulateSOSDispatch(requestId, donorId) {
    const request = PulseStorage.getRequestById(requestId);
    const donor = PulseStorage.getDonorById(donorId);

    if (!request || !donor) return;

    PulseUtils.showToast(
      `[SIMULATION]: Emergency broadcast simulated to ${donor.name} (${PulseUtils.maskPhone(donor.phone)}) for ${request.patientName}'s ${request.bloodGroup} requirement at ${request.hospitalName}. No real SMS dispatched.`,
      'success',
      6000
    );
  }

  /**
   * Open modal or prompt to update SOS status
   */
  function openStatusMenu(requestId) {
    const request = PulseStorage.getRequestById(requestId);
    if (!request) return;

    const modal = document.getElementById('sos-status-modal');
    if (!modal) return;

    document.getElementById('sos-status-modal-id').textContent = request.id;
    document.getElementById('sos-status-modal-patient').textContent = request.patientName;
    document.getElementById('sos-status-select').value = request.status;
    document.getElementById('sos-status-input-req-id').value = request.id;

    PulseUtils.openModal('sos-status-modal');
  }

  /**
   * Save status update
   */
  function saveStatusUpdate() {
    const reqId = document.getElementById('sos-status-input-req-id').value;
    const newStatus = document.getElementById('sos-status-select').value;
    const request = PulseStorage.getRequestById(reqId);

    if (!request) return;

    request.status = newStatus;
    PulseStorage.saveRequest(request);
    PulseUtils.closeModal('sos-status-modal');
    PulseUtils.showToast(`Request ${reqId} status updated to "${newStatus}".`, 'info');
  }

  /**
   * Confirm and delete SOS request
   */
  function confirmDelete(requestId) {
    const request = PulseStorage.getRequestById(requestId);
    if (!request) return;

    PulseUtils.confirmDialog({
      title: 'Remove SOS Request',
      message: `Are you sure you want to remove SOS request ${request.id} for ${request.patientName}?`,
      confirmText: 'Remove Request',
      isDangerous: true,
      onConfirm: () => {
        PulseStorage.deleteRequest(requestId);
        PulseUtils.showToast(`SOS request ${request.id} removed.`, 'info');
      }
    });
  }

  return {
    init,
    findMatchingDonors,
    expandMatchingRadius,
    simulateSOSDispatch,
    openStatusMenu,
    saveStatusUpdate,
    confirmDelete,
    renderSOSBoard,
    renderEmergencyTicker
  };
})();

window.PulseSOS = PulseSOS;
