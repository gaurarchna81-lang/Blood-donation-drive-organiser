/**
 * PulseConnect - Blood Donation Camps Directory (drives.js)
 * 
 * Group Member Responsibility: Member 2 (Camps and Booking System)
 * 
 * Implements:
 * - Preloaded and newly organized blood donation drives directory
 * - Multi-criteria search (by camp title, venue, city, PIN code)
 * - Category and date-range filtering
 * - Sorting by upcoming event dates
 * - Dynamic slot capacity calculation & progress indicators
 * - Camp details modal and direct "Book a Slot" workflow triggering
 */

const PulseDrives = (function () {
  'use strict';

  let currentSearch = '';
  let currentCity = 'all';
  let currentCategory = 'all';
  let currentDateFilter = 'all';
  let currentSort = 'date-asc';

  /**
   * Initialize Drives Directory module
   */
  function init() {
    renderCampsDirectory();
    populateCityFilter();
    attachFilterListeners();
    attachStorageListener();
  }

  /**
   * Listen for changes from Central Storage
   */
  function attachStorageListener() {
    window.addEventListener('pulse_data_changed', (e) => {
      if (e.detail.key === PulseStorage.KEYS.CAMPS || e.detail.key === PulseStorage.KEYS.BOOKINGS || e.detail.key === 'all') {
        renderCampsDirectory();
        populateCityFilter();
      }
    });
  }

  /**
   * Populate unique cities in the camp city dropdown
   */
  function populateCityFilter() {
    const citySelect = document.getElementById('camp-filter-city');
    if (!citySelect) return;

    const camps = PulseStorage.getCamps();
    const cities = Array.from(new Set(camps.map(c => c.city).filter(Boolean))).sort();

    const currentVal = citySelect.value;
    citySelect.innerHTML = '<option value="all">All Cities</option>' +
      cities.map(c => `<option value="${PulseUtils.escapeHtml(c)}">${PulseUtils.escapeHtml(c)}</option>`).join('');

    if (cities.includes(currentVal)) {
      citySelect.value = currentVal;
    }
  }

  /**
   * Attach search, filter, and sort listeners
   */
  function attachFilterListeners() {
    const searchInput = document.getElementById('camp-search-input');
    const citySelect = document.getElementById('camp-filter-city');
    const categorySelect = document.getElementById('camp-filter-category');
    const dateSelect = document.getElementById('camp-filter-date');
    const sortSelect = document.getElementById('camp-sort-select');
    const resetBtn = document.getElementById('camp-filter-reset');

    if (searchInput) {
      searchInput.addEventListener('input', PulseUtils.debounce((e) => {
        currentSearch = e.target.value.trim().toLowerCase();
        renderCampsDirectory();
      }, 250));
    }

    if (citySelect) {
      citySelect.addEventListener('change', (e) => {
        currentCity = e.target.value;
        renderCampsDirectory();
      });
    }

    if (categorySelect) {
      categorySelect.addEventListener('change', (e) => {
        currentCategory = e.target.value;
        renderCampsDirectory();
      });
    }

    if (dateSelect) {
      dateSelect.addEventListener('change', (e) => {
        currentDateFilter = e.target.value;
        renderCampsDirectory();
      });
    }

    if (sortSelect) {
      sortSelect.addEventListener('change', (e) => {
        currentSort = e.target.value;
        renderCampsDirectory();
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        currentSearch = '';
        currentCity = 'all';
        currentCategory = 'all';
        currentDateFilter = 'all';
        currentSort = 'date-asc';

        if (searchInput) searchInput.value = '';
        if (citySelect) citySelect.value = 'all';
        if (categorySelect) categorySelect.value = 'all';
        if (dateSelect) dateSelect.value = 'all';
        if (sortSelect) sortSelect.value = 'date-asc';

        renderCampsDirectory();
      });
    }
  }

  /**
   * Filter and sort camps
   */
  function getFilteredCamps() {
    const camps = PulseStorage.getCamps();
    const todayStr = new Date().toISOString().split('T')[0];

    const filtered = camps.filter(camp => {
      // 1. Text Search (Name, Venue, City, PIN)
      if (currentSearch) {
        const matchName = (camp.name || '').toLowerCase().includes(currentSearch);
        const matchVenue = (camp.venue || '').toLowerCase().includes(currentSearch);
        const matchCity = (camp.city || '').toLowerCase().includes(currentSearch);
        const matchPin = (camp.pinCode || '').includes(currentSearch);
        const matchOrg = (camp.organizerName || '').toLowerCase().includes(currentSearch);

        if (!matchName && !matchVenue && !matchCity && !matchPin && !matchOrg) {
          return false;
        }
      }

      // 2. City Filter
      if (currentCity !== 'all' && (camp.city || '').toLowerCase() !== currentCity.toLowerCase()) {
        return false;
      }

      // 3. Category Filter
      if (currentCategory !== 'all' && camp.organizationType !== currentCategory) {
        return false;
      }

      // 4. Date Filter
      if (currentDateFilter === 'today') {
        if (camp.date !== todayStr) return false;
      } else if (currentDateFilter === 'upcoming') {
        if (camp.date < todayStr) return false;
      } else if (currentDateFilter === 'this-week') {
        const nextWeek = PulseUtils.addDaysToDate(todayStr, 7);
        if (camp.date < todayStr || camp.date > nextWeek) return false;
      } else if (currentDateFilter === 'past') {
        if (camp.date >= todayStr) return false;
      }

      return true;
    });

    // Sorting
    filtered.sort((a, b) => {
      if (currentSort === 'date-asc') {
        return new Date(a.date) - new Date(b.date);
      } else if (currentSort === 'date-desc') {
        return new Date(b.date) - new Date(a.date);
      } else if (currentSort === 'slots-desc') {
        const slotsA = (a.totalSlots || 0) - (a.bookedSlots || 0);
        const slotsB = (b.totalSlots || 0) - (b.bookedSlots || 0);
        return slotsB - slotsA;
      } else if (currentSort === 'target-desc') {
        return (b.targetUnits || 0) - (a.targetUnits || 0);
      }
      return 0;
    });

    return filtered;
  }

  /**
   * Render camp directory cards
   */
  function renderCampsDirectory() {
    const container = document.getElementById('camps-cards-container');
    const countBadge = document.getElementById('camps-count-badge');
    const emptyState = document.getElementById('camps-empty-state');

    if (!container) return;

    const camps = getFilteredCamps();

    if (countBadge) {
      countBadge.textContent = `${camps.length} Drives Available`;
    }

    if (camps.length === 0) {
      container.innerHTML = '';
      if (emptyState) emptyState.style.display = 'block';
      return;
    }

    if (emptyState) emptyState.style.display = 'none';

    container.innerHTML = camps.map(camp => {
      const booked = camp.bookedSlots || 0;
      const total = camp.totalSlots || 50;
      const available = Math.max(0, total - booked);
      const percentBooked = Math.min(100, Math.round((booked / total) * 100));
      const isFull = available <= 0 || camp.status === 'full';

      // Status badge calculation
      let statusBadgeClass = 'badge-primary';
      let statusText = 'Upcoming';

      if (isFull) {
        statusBadgeClass = 'badge-danger';
        statusText = 'Full';
      } else if (camp.date === new Date().toISOString().split('T')[0]) {
        statusBadgeClass = 'badge-success';
        statusText = 'Active Today';
      } else if (PulseUtils.isPastDate(camp.date)) {
        statusBadgeClass = 'badge-secondary';
        statusText = 'Completed';
      }

      // Category icon
      let catIcon = 'fa-building-columns';
      if (camp.organizationType === 'Hospital') catIcon = 'fa-hospital';
      if (camp.organizationType === 'Community') catIcon = 'fa-people-group';
      if (camp.organizationType === 'Residential') catIcon = 'fa-city';

      return `
        <div class="camp-card animate-fade">
          <div class="camp-card-header">
            <div class="camp-category-pill">
              <i class="fa-solid ${catIcon} me-1"></i> ${camp.organizationType || 'Community'} Drive
            </div>
            <span class="badge ${statusBadgeClass}">${statusText}</span>
          </div>

          <div class="camp-card-body">
            <h3 class="camp-title">${PulseUtils.escapeHtml(camp.name)}</h3>
            <p class="camp-organizer text-muted text-sm">
              <i class="fa-solid fa-user-tie me-1"></i> Organized by: <strong>${PulseUtils.escapeHtml(camp.organizerName)}</strong>
            </p>

            <div class="camp-meta-list">
              <div class="camp-meta-item">
                <i class="fa-solid fa-location-dot text-primary"></i>
                <span>${PulseUtils.escapeHtml(camp.venue)}, <strong>${PulseUtils.escapeHtml(camp.city)}</strong> (${PulseUtils.escapeHtml(camp.pinCode)})</span>
              </div>
              <div class="camp-meta-item">
                <i class="fa-solid fa-calendar-days text-primary"></i>
                <span>${PulseUtils.formatDate(camp.date)} &bull; ${PulseUtils.formatTime(camp.startTime)} – ${PulseUtils.formatTime(camp.endTime)}</span>
              </div>
              <div class="camp-meta-item">
                <i class="fa-solid fa-bullseye text-primary"></i>
                <span>Target Collection: <strong>${camp.targetUnits} Blood Units</strong></span>
              </div>
            </div>

            <!-- Capacity Progress Bar -->
            <div class="camp-capacity-wrap mt-3">
              <div class="d-flex justify-content-between text-xs mb-1">
                <span>Slots Reserved: <strong>${booked} / ${total}</strong></span>
                <span class="${isFull ? 'text-danger font-bold' : 'text-success'}">
                  ${isFull ? 'No Slots Left' : `${available} Available`}
                </span>
              </div>
              <div class="progress">
                <div class="progress-bar ${isFull ? 'bg-danger' : percentBooked > 80 ? 'bg-warning' : 'bg-primary'}" 
                     role="progressbar" 
                     style="width: ${percentBooked}%;" 
                     aria-valuenow="${percentBooked}" 
                     aria-valuemin="0" 
                     aria-valuemax="100">
                </div>
              </div>
            </div>
          </div>

          <div class="camp-card-footer">
            <button type="button" class="btn btn-outline btn-sm" 
                    onclick="PulseDrives.openCampDetailsModal('${camp.id}')">
              <i class="fa-solid fa-circle-info me-1"></i> Details
            </button>
            <button type="button" class="btn btn-primary btn-sm ${isFull ? 'disabled' : ''}" 
                    onclick="PulseBookings.openBookingModal('${camp.id}')"
                    ${isFull ? 'disabled' : ''}>
              <i class="fa-solid fa-ticket me-1"></i> ${isFull ? 'Camp Full' : 'Book a Slot'}
            </button>
          </div>
        </div>
      `;
    }).join('');
  }

  /**
   * Open full details modal for a specific camp
   */
  function openCampDetailsModal(campId) {
    const camp = PulseStorage.getCampById(campId);
    if (!camp) return;

    const modal = document.getElementById('camp-details-modal');
    if (!modal) return;

    const available = Math.max(0, (camp.totalSlots || 50) - (camp.bookedSlots || 0));

    document.getElementById('modal-camp-title').textContent = camp.name;
    document.getElementById('modal-camp-org').textContent = camp.organizerName;
    document.getElementById('modal-camp-category').textContent = `${camp.organizationType} Blood Drive`;
    document.getElementById('modal-camp-venue').textContent = `${camp.venue}, ${camp.city} - ${camp.pinCode}`;
    document.getElementById('modal-camp-datetime').textContent = `${PulseUtils.formatDate(camp.date)} from ${PulseUtils.formatTime(camp.startTime)} to ${PulseUtils.formatTime(camp.endTime)}`;
    document.getElementById('modal-camp-target').textContent = `${camp.targetUnits} Units Target`;
    document.getElementById('modal-camp-slots').textContent = `${available} slots available (${camp.bookedSlots || 0} already reserved out of ${camp.totalSlots || 50})`;
    document.getElementById('modal-camp-volunteers').textContent = `${camp.volunteersNeeded || 5} Student/Community Volunteers on duty`;
    document.getElementById('modal-camp-desc').textContent = camp.description || 'Community blood drive organized to support voluntary blood donation and emergency medical reserves.';
    document.getElementById('modal-camp-contact').textContent = `Helpline: +91 ${camp.contactPhone || '9820112233'} | Email: ${camp.contactEmail || 'info@pulseconnect.org'}`;

    const bookBtn = document.getElementById('modal-camp-book-btn');
    if (bookBtn) {
      if (available <= 0 || camp.status === 'full') {
        bookBtn.classList.add('disabled');
        bookBtn.setAttribute('disabled', 'true');
        bookBtn.textContent = 'Camp is Full';
      } else {
        bookBtn.classList.remove('disabled');
        bookBtn.removeAttribute('disabled');
        bookBtn.innerHTML = '<i class="fa-solid fa-ticket me-2"></i> Book Appointment Now';
        bookBtn.onclick = () => {
          PulseUtils.closeModal('camp-details-modal');
          PulseBookings.openBookingModal(camp.id);
        };
      }
    }

    PulseUtils.openModal('camp-details-modal');
  }

  return {
    init,
    renderCampsDirectory,
    openCampDetailsModal,
    getFilteredCamps
  };
})();

window.PulseDrives = PulseDrives;
