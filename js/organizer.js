/**
 * PulseConnect - Community Organizer Dashboard (organizer.js)
 * 
 * Group Member Responsibility: Member 4 (Organizer & Emergency Management)
 * 
 * Implements:
 * - Community Organizer Portal for NGOs, College Clubs, RWAs & Blood Banks
 * - Form validation for publishing community blood donation drives
 * - Automatic prevention of past camp dates
 * - Real-time synchronization with Central Camp Directory
 * - Organizer KPI Dashboard: Total Drives, Total Bookings, Capacity, Target Units, Volunteers
 * - Edit and delete capabilities for demo camps
 * - Clear demo authentication banner
 */

const PulseOrganizer = (function () {
  'use strict';

  let editingCampId = null;

  /**
   * Initialize module
   */
  function init() {
    renderOrganizerKPIs();
    renderOrganizerCampsTable();
    attachPublishFormListener();
    attachStorageListener();
  }

  /**
   * Listen for changes from central storage
   */
  function attachStorageListener() {
    window.addEventListener('pulse_data_changed', (e) => {
      if (e.detail.key === PulseStorage.KEYS.CAMPS || e.detail.key === PulseStorage.KEYS.BOOKINGS || e.detail.key === 'all') {
        renderOrganizerKPIs();
        renderOrganizerCampsTable();
      }
    });
  }

  /**
   * Render Organizer KPI summary counters
   */
  function renderOrganizerKPIs() {
    const camps = PulseStorage.getCamps();
    const bookings = PulseStorage.getBookings();

    const totalCamps = camps.length;
    const totalTargetUnits = camps.reduce((sum, c) => sum + (c.targetUnits || 0), 0);
    const totalSlots = camps.reduce((sum, c) => sum + (c.totalSlots || 0), 0);
    const totalBooked = camps.reduce((sum, c) => sum + (c.bookedSlots || 0), 0);
    const totalAvailableSlots = Math.max(0, totalSlots - totalBooked);
    const totalVolunteers = camps.reduce((sum, c) => sum + (c.volunteersNeeded || 0), 0);

    const elCamps = document.getElementById('org-kpi-total-camps');
    const elBookings = document.getElementById('org-kpi-total-bookings');
    const elSlots = document.getElementById('org-kpi-available-slots');
    const elTarget = document.getElementById('org-kpi-target-units');
    const elVolunteers = document.getElementById('org-kpi-volunteers');

    if (elCamps) elCamps.textContent = totalCamps;
    if (elBookings) elBookings.textContent = totalBooked;
    if (elSlots) elSlots.textContent = totalAvailableSlots;
    if (elTarget) elTarget.textContent = totalTargetUnits;
    if (elVolunteers) elVolunteers.textContent = totalVolunteers;
  }

  /**
   * Attach publish camp form listener
   */
  function attachPublishFormListener() {
    const form = document.getElementById('organizer-publish-camp-form');
    if (!form) return;

    // Set minimum date to today
    const dateInput = form['campDate'];
    if (dateInput) {
      dateInput.min = new Date().toISOString().split('T')[0];
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      handlePublishSubmit(form);
    });
  }

  /**
   * Validate and save published camp
   */
  function handlePublishSubmit(form) {
    const orgName = form['organizationName']?.value?.trim();
    const organizerName = form['organizerName']?.value?.trim();
    const email = form['email']?.value?.trim().toLowerCase();
    const phone = form['phone']?.value?.trim().replace(/\D/g, '');
    const campTitle = form['campTitle']?.value?.trim();
    const orgType = form['organizationType']?.value || 'Community';
    const venue = form['venue']?.value?.trim();
    const city = form['city']?.value?.trim();
    const pinCode = form['pinCode']?.value?.trim().replace(/\D/g, '');
    const campDate = form['campDate']?.value;
    const startTime = form['startTime']?.value;
    const endTime = form['endTime']?.value;
    const targetUnits = parseInt(form['targetUnits']?.value, 10);
    const totalSlots = parseInt(form['totalSlots']?.value, 10);
    const volunteersNeeded = parseInt(form['volunteersNeeded']?.value, 10) || 5;
    const description = form['description']?.value?.trim();

    // 1. Validate required fields
    if (!orgName || !organizerName || !email || !phone || !campTitle || !venue || !city || !pinCode || !campDate || !startTime || !endTime) {
      PulseUtils.showToast('Please fill in all required camp details.', 'error');
      return;
    }

    // 2. Validate email and phone
    if (!PulseUtils.isValidEmail(email)) {
      PulseUtils.showToast('Please provide a valid organizer email address.', 'error');
      return;
    }

    if (!PulseUtils.isValidIndianPhone(phone)) {
      PulseUtils.showToast('Please provide a valid 10-digit Indian contact phone number.', 'error');
      return;
    }

    // 3. Prevent past camp dates
    if (PulseUtils.isPastDate(campDate)) {
      PulseUtils.showToast('Camp date cannot be in the past. Please choose today or an upcoming date.', 'error');
      return;
    }

    // 4. Validate numbers
    if (isNaN(targetUnits) || targetUnits <= 0) {
      PulseUtils.showToast('Target collection units must be greater than zero.', 'error');
      return;
    }

    if (isNaN(totalSlots) || totalSlots <= 0) {
      PulseUtils.showToast('Total appointment slots must be greater than zero.', 'error');
      return;
    }

    // 5. Construct or update camp record
    let campId = editingCampId || PulseUtils.generateId('CAMP');
    let existingCamp = editingCampId ? PulseStorage.getCampById(editingCampId) : null;

    const campData = {
      id: campId,
      name: campTitle,
      organizerName: `${organizerName} (${orgName})`,
      organizationType: orgType,
      venue: venue,
      city: city,
      pinCode: pinCode,
      date: campDate,
      startTime: startTime,
      endTime: endTime,
      totalSlots: totalSlots,
      bookedSlots: existingCamp ? existingCamp.bookedSlots : 0,
      targetUnits: targetUnits,
      collectedUnits: existingCamp ? existingCamp.collectedUnits : 0,
      status: existingCamp ? existingCamp.status : 'upcoming',
      volunteersNeeded: volunteersNeeded,
      description: description || `Community blood donation drive organized by ${orgName}.`,
      contactPhone: phone,
      contactEmail: email
    };

    const saved = PulseStorage.saveCamp(campData);
    if (saved) {
      form.reset();
      editingCampId = null;

      const submitBtn = form.querySelector('button[type="submit"]');
      if (submitBtn) {
        submitBtn.innerHTML = '<i class="fa-solid fa-plus-circle me-2"></i> Publish Blood Drive';
      }

      PulseUtils.showToast(`Camp "${campTitle}" published successfully! ID: ${campId}`, 'success', 5000);
      renderOrganizerCampsTable();
      renderOrganizerKPIs();
    } else {
      PulseUtils.showToast('Failed to save camp. LocalStorage write failed.', 'error');
    }
  }

  /**
   * Render table of camps managed by organizer
   */
  function renderOrganizerCampsTable() {
    const tbody = document.getElementById('organizer-camps-table-body');
    if (!tbody) return;

    const camps = PulseStorage.getCamps();

    if (camps.length === 0) {
      tbody.innerHTML = '<tr><td colspan="6" class="text-center text-muted py-4">No blood donation drives published yet.</td></tr>';
      return;
    }

    tbody.innerHTML = camps.map(camp => {
      const booked = camp.bookedSlots || 0;
      const total = camp.totalSlots || 50;
      const available = Math.max(0, total - booked);

      return `
        <tr>
          <td>
            <strong>${PulseUtils.escapeHtml(camp.name)}</strong>
            <div class="text-xs text-muted">${PulseUtils.escapeHtml(camp.organizerName)}</div>
          </td>
          <td>
            <div>${PulseUtils.formatDate(camp.date)}</div>
            <div class="text-xs text-muted">${PulseUtils.formatTime(camp.startTime)} - ${PulseUtils.formatTime(camp.endTime)}</div>
          </td>
          <td>
            <div>${PulseUtils.escapeHtml(camp.city)}</div>
            <div class="text-xs text-muted">${PulseUtils.escapeHtml(camp.venue)}</div>
          </td>
          <td>
            <div class="text-sm font-semibold">${booked} / ${total}</div>
            <div class="text-xs ${available > 0 ? 'text-success' : 'text-danger font-bold'}">${available} left</div>
          </td>
          <td>
            <span class="badge ${camp.status === 'full' ? 'badge-danger' : 'badge-primary'}">${camp.status}</span>
          </td>
          <td>
            <div class="action-btn-group">
              <button type="button" class="btn btn-xs btn-outline" 
                      onclick="PulseOrganizer.editCamp('${camp.id}')"
                      title="Edit Camp Information">
                <i class="fa-solid fa-pen-to-square"></i>
              </button>
              <button type="button" class="btn btn-xs btn-outline-danger" 
                      onclick="PulseOrganizer.deleteCamp('${camp.id}')"
                      title="Delete Demo Camp">
                <i class="fa-solid fa-trash-can"></i>
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join('');
  }

  /**
   * Edit existing camp
   */
  function editCamp(campId) {
    const camp = PulseStorage.getCampById(campId);
    if (!camp) return;

    const form = document.getElementById('organizer-publish-camp-form');
    if (!form) return;

    editingCampId = camp.id;

    // Prefill fields
    if (form['campTitle']) form['campTitle'].value = camp.name;
    if (form['organizationType']) form['organizationType'].value = camp.organizationType || 'Community';
    if (form['venue']) form['venue'].value = camp.venue;
    if (form['city']) form['city'].value = camp.city;
    if (form['pinCode']) form['pinCode'].value = camp.pinCode;
    if (form['campDate']) form['campDate'].value = camp.date;
    if (form['startTime']) form['startTime'].value = camp.startTime;
    if (form['endTime']) form['endTime'].value = camp.endTime;
    if (form['targetUnits']) form['targetUnits'].value = camp.targetUnits;
    if (form['totalSlots']) form['totalSlots'].value = camp.totalSlots;
    if (form['volunteersNeeded']) form['volunteersNeeded'].value = camp.volunteersNeeded || 5;
    if (form['description']) form['description'].value = camp.description || '';
    if (form['email']) form['email'].value = camp.contactEmail || '';
    if (form['phone']) form['phone'].value = camp.contactPhone || '';

    const submitBtn = form.querySelector('button[type="submit"]');
    if (submitBtn) {
      submitBtn.innerHTML = '<i class="fa-solid fa-floppy-disk me-2"></i> Update Camp Details';
    }

    form.scrollIntoView({ behavior: 'smooth' });
    PulseUtils.showToast(`Editing camp "${camp.name}". Update fields and save changes.`, 'info');
  }

  /**
   * Delete demo camp
   */
  function deleteCamp(campId) {
    const camp = PulseStorage.getCampById(campId);
    if (!camp) return;

    PulseUtils.confirmDialog({
      title: 'Delete Blood Donation Drive',
      message: `Are you sure you want to delete "${camp.name}"? This will also affect any associated demo bookings.`,
      confirmText: 'Delete Drive',
      isDangerous: true,
      onConfirm: () => {
        PulseStorage.deleteCamp(campId);
        PulseUtils.showToast(`Camp "${camp.name}" deleted successfully.`, 'info');
      }
    });
  }

  return {
    init,
    renderOrganizerKPIs,
    renderOrganizerCampsTable,
    editCamp,
    deleteCamp
  };
})();

window.PulseOrganizer = PulseOrganizer;
