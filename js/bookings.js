/**
 * PulseConnect - Appointment Booking System (bookings.js)
 * 
 * Group Member Responsibility: Member 2 (Camps and Booking System)
 * 
 * Implements:
 * - Interactive appointment booking modal
 * - Dynamic slot availability & time-slot selection (10:00 AM, 11:30 AM, 02:00 PM, 03:30 PM)
 * - Duplicate booking detection (same donor email/phone + same camp)
 * - Real-time overbooking prevention
 * - Unique Booking ID generation (e.g. BK-2026-XXXX)
 * - Digital Appointment Pass with demo QR code & printable view
 * - Booking cancellation and automated slot restoration
 * - "My Appointments" self-service portal
 */

const PulseBookings = (function () {
  'use strict';

  // Standard slot schedules per camp day
  const STANDARD_SLOTS = [
    '10:00 AM',
    '11:30 AM',
    '02:00 PM',
    '03:30 PM'
  ];

  let activeCampForBooking = null;

  /**
   * Initialize module
   */
  function init() {
    attachBookingFormListener();
    renderMyAppointments();
    attachStorageListener();
  }

  /**
   * Central storage listener
   */
  function attachStorageListener() {
    window.addEventListener('pulse_data_changed', (e) => {
      if (e.detail.key === PulseStorage.KEYS.BOOKINGS || e.detail.key === 'all') {
        renderMyAppointments();
      }
    });
  }

  /**
   * Open booking modal preselected for a specific camp or general selection
   */
  function openBookingModal(campId) {
    const camps = PulseStorage.getCamps();
    const campSelect = document.getElementById('booking-camp-select');
    const form = document.getElementById('booking-appointment-form');

    if (!campSelect || !form) return;

    // Populate camps in select dropdown
    campSelect.innerHTML = '<option value="">-- Choose a Blood Donation Camp --</option>' +
      camps.map(c => {
        const available = Math.max(0, (c.totalSlots || 50) - (c.bookedSlots || 0));
        const disabled = available <= 0 || c.status === 'full' ? 'disabled' : '';
        return `<option value="${c.id}" ${disabled}>${PulseUtils.escapeHtml(c.name)} (${c.city}) - ${available} slots left</option>`;
      }).join('');

    if (campId) {
      campSelect.value = campId;
      onCampSelected(campId);
    } else {
      resetCampDetailsInModal();
    }

    campSelect.onchange = (e) => {
      onCampSelected(e.target.value);
    };

    PulseUtils.openModal('booking-modal');
  }

  /**
   * When camp is picked in modal, populate date and available time slots
   */
  function onCampSelected(campId) {
    const camp = PulseStorage.getCampById(campId);
    activeCampForBooking = camp;

    const infoBox = document.getElementById('booking-camp-quick-info');
    const dateInput = document.getElementById('booking-date-input');
    const slotsWrap = document.getElementById('booking-slots-container');

    if (!camp) {
      resetCampDetailsInModal();
      return;
    }

    const availableSlots = Math.max(0, (camp.totalSlots || 50) - (camp.bookedSlots || 0));

    if (infoBox) {
      infoBox.style.display = 'block';
      infoBox.innerHTML = `
        <div class="booking-camp-card-preview">
          <h5><i class="fa-solid fa-hospital-user text-primary me-2"></i>${PulseUtils.escapeHtml(camp.name)}</h5>
          <p class="text-sm text-muted mb-1"><i class="fa-solid fa-location-dot me-1"></i> ${PulseUtils.escapeHtml(camp.venue)}, ${PulseUtils.escapeHtml(camp.city)}</p>
          <div class="d-flex justify-content-between text-xs">
            <span><strong>Date:</strong> ${PulseUtils.formatDate(camp.date)}</span>
            <span class="${availableSlots > 0 ? 'text-success' : 'text-danger font-bold'}">
              <strong>${availableSlots}</strong> slots remaining
            </span>
          </div>
        </div>
      `;
    }

    if (dateInput) {
      dateInput.value = camp.date;
      dateInput.min = camp.date;
      dateInput.max = camp.date;
    }

    // Render time slot radio cards
    if (slotsWrap) {
      renderTimeSlots(camp);
    }
  }

  function resetCampDetailsInModal() {
    activeCampForBooking = null;
    const infoBox = document.getElementById('booking-camp-quick-info');
    const slotsWrap = document.getElementById('booking-slots-container');
    if (infoBox) infoBox.style.display = 'none';
    if (slotsWrap) slotsWrap.innerHTML = '<p class="text-muted text-sm">Please select a camp to view available time slots.</p>';
  }

  /**
   * Render time slot chips with capacity counts
   */
  function renderTimeSlots(camp) {
    const slotsWrap = document.getElementById('booking-slots-container');
    if (!slotsWrap) return;

    // Count bookings per slot
    const allBookings = PulseStorage.getBookings();
    const campBookings = allBookings.filter(b => b.campId === camp.id && b.status !== 'Cancelled');

    const slotMaxPerSlot = Math.ceil((camp.totalSlots || 50) / STANDARD_SLOTS.length);

    slotsWrap.innerHTML = STANDARD_SLOTS.map((slot, index) => {
      const bookedCount = campBookings.filter(b => b.timeSlot === slot).length;
      const slotRemaining = Math.max(0, slotMaxPerSlot - bookedCount);
      const isSlotFull = slotRemaining <= 0;

      return `
        <label class="slot-chip ${isSlotFull ? 'slot-full' : ''}">
          <input type="radio" name="booking-timeslot" value="${slot}" ${isSlotFull ? 'disabled' : index === 0 ? 'checked' : ''}>
          <div class="slot-chip-inner">
            <span class="slot-time"><i class="fa-regular fa-clock me-1"></i>${slot}</span>
            <span class="slot-count ${isSlotFull ? 'text-danger' : 'text-muted'}">${isSlotFull ? 'Filled' : `${slotRemaining} left`}</span>
          </div>
        </label>
      `;
    }).join('');
  }

  /**
   * Attach booking submission listener
   */
  function attachBookingFormListener() {
    const form = document.getElementById('booking-appointment-form');
    if (!form) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      handleBookingSubmit(form);
    });
  }

  /**
   * Process and validate appointment booking
   */
  function handleBookingSubmit(form) {
    const campId = form['campId']?.value;
    const donorName = form['donorName']?.value?.trim();
    const donorPhone = form['donorPhone']?.value?.trim().replace(/\D/g, '');
    const donorEmail = form['donorEmail']?.value?.trim().toLowerCase();
    const bloodGroup = form['bloodGroup']?.value;
    const appointmentDate = form['appointmentDate']?.value;
    const slotRadio = form.querySelector('input[name="booking-timeslot"]:checked');
    const timeSlot = slotRadio ? slotRadio.value : null;

    // 1. Basic validation
    if (!campId || !donorName || !donorPhone || !donorEmail || !bloodGroup || !timeSlot) {
      PulseUtils.showToast('Please fill out all booking information and select a time slot.', 'error');
      return;
    }

    if (!PulseUtils.isValidEmail(donorEmail)) {
      PulseUtils.showToast('Please enter a valid email address.', 'error');
      return;
    }

    if (!PulseUtils.isValidIndianPhone(donorPhone)) {
      PulseUtils.showToast('Please enter a valid 10-digit Indian phone number.', 'error');
      return;
    }

    const camp = PulseStorage.getCampById(campId);
    if (!camp) {
      PulseUtils.showToast('Selected donation camp was not found.', 'error');
      return;
    }

    // 2. Overbooking check
    const availableSlots = Math.max(0, (camp.totalSlots || 50) - (camp.bookedSlots || 0));
    if (availableSlots <= 0 || camp.status === 'full') {
      PulseUtils.showToast('Sorry! All donation slots for this camp are currently filled.', 'error');
      return;
    }

    // 3. Duplicate booking prevention (same donor email or phone for this camp)
    const existingBookings = PulseStorage.getBookings();
    const hasDuplicate = existingBookings.some(b => 
      b.campId === campId && 
      b.status !== 'Cancelled' && 
      (b.donorEmail === donorEmail || b.donorPhone === donorPhone)
    );

    if (hasDuplicate) {
      PulseUtils.showToast('A booking already exists for this donor at this blood donation camp.', 'warning');
      return;
    }

    // 4. Construct booking object
    const bookingId = PulseUtils.generateId('BK');
    const newBooking = {
      id: bookingId,
      campId: camp.id,
      campName: camp.name,
      venue: camp.venue,
      city: camp.city,
      pinCode: camp.pinCode,
      donorName: donorName,
      donorPhone: donorPhone,
      donorEmail: donorEmail,
      bloodGroup: bloodGroup,
      date: appointmentDate || camp.date,
      timeSlot: timeSlot,
      status: 'Confirmed',
      bookedAt: new Date().toISOString()
    };

    // 5. Update Camp Slots
    camp.bookedSlots = (camp.bookedSlots || 0) + 1;
    if (camp.bookedSlots >= (camp.totalSlots || 50)) {
      camp.status = 'full';
    }
    PulseStorage.saveCamp(camp);

    // 6. Save Booking
    PulseStorage.saveBooking(newBooking);

    // 7. Reset Form & Close Modal
    form.reset();
    PulseUtils.closeModal('booking-modal');

    // 8. Show Toast and Display Digital Pass
    PulseUtils.showToast(`Appointment confirmed! Booking ID: ${bookingId}`, 'success', 5000);
    displayAppointmentPass(newBooking);
  }

  /**
   * Display digital appointment pass modal
   */
  function displayAppointmentPass(booking) {
    const modal = document.getElementById('appointment-pass-modal');
    if (!modal) return;

    document.getElementById('pass-booking-id').textContent = booking.id;
    document.getElementById('pass-donor-name').textContent = booking.donorName;
    document.getElementById('pass-blood-group').textContent = booking.bloodGroup;
    document.getElementById('pass-camp-name').textContent = booking.campName;
    document.getElementById('pass-venue').textContent = `${booking.venue}, ${booking.city} (${booking.pinCode || ''})`;
    document.getElementById('pass-date').textContent = PulseUtils.formatDate(booking.date);
    document.getElementById('pass-time').textContent = booking.timeSlot;
    document.getElementById('pass-status').textContent = booking.status;
    document.getElementById('pass-masked-phone').textContent = PulseUtils.maskPhone(booking.donorPhone);
    document.getElementById('pass-booked-at').textContent = `Issued: ${PulseUtils.formatDate(booking.bookedAt)}`;

    // Set active booking ID for actions
    modal.setAttribute('data-booking-id', booking.id);

    PulseUtils.openModal('appointment-pass-modal');
  }

  /**
   * Cancel booking and release slot back to the camp
   */
  function cancelBooking(bookingId) {
    const booking = PulseStorage.getBookingById(bookingId);
    if (!booking) return;

    PulseUtils.confirmDialog({
      title: 'Cancel Appointment',
      message: `Are you sure you want to cancel appointment ${booking.id} for ${booking.campName}? Your slot will be released for other donors.`,
      confirmText: 'Cancel Booking',
      isDangerous: true,
      onConfirm: () => {
        // Release slot in camp
        const camp = PulseStorage.getCampById(booking.campId);
        if (camp && (camp.bookedSlots || 0) > 0) {
          camp.bookedSlots -= 1;
          if (camp.status === 'full') {
            camp.status = 'upcoming';
          }
          PulseStorage.saveCamp(camp);
        }

        // Update booking status
        booking.status = 'Cancelled';
        booking.cancelledAt = new Date().toISOString();
        PulseStorage.saveBooking(booking);

        PulseUtils.closeModal('appointment-pass-modal');
        PulseUtils.showToast(`Booking ${bookingId} has been successfully cancelled. Slot released.`, 'info');
      }
    });
  }

  /**
   * Print appointment pass
   */
  function printPass() {
    window.print();
  }

  /**
   * Render "My Appointments" directory
   */
  function renderMyAppointments() {
    const container = document.getElementById('my-appointments-list');
    const emptyState = document.getElementById('my-appointments-empty');
    if (!container) return;

    const bookings = PulseStorage.getBookings();

    if (bookings.length === 0) {
      container.innerHTML = '';
      if (emptyState) emptyState.style.display = 'block';
      return;
    }

    if (emptyState) emptyState.style.display = 'none';

    container.innerHTML = bookings.map(b => {
      const isCancelled = b.status === 'Cancelled';
      return `
        <div class="appointment-card ${isCancelled ? 'appointment-cancelled' : ''}">
          <div class="appointment-header">
            <div>
              <span class="appointment-id-pill">${b.id}</span>
              <h4 class="appointment-camp-name">${PulseUtils.escapeHtml(b.campName)}</h4>
            </div>
            <span class="badge ${isCancelled ? 'badge-secondary' : 'badge-success'}">${b.status}</span>
          </div>

          <div class="appointment-body">
            <div class="appointment-meta-grid">
              <div>
                <span class="text-xs text-muted">Donor Name</span>
                <p class="font-semibold mb-0">${PulseUtils.escapeHtml(b.donorName)} (${b.bloodGroup})</p>
              </div>
              <div>
                <span class="text-xs text-muted">Date & Time</span>
                <p class="font-semibold mb-0">${PulseUtils.formatDate(b.date)} &bull; ${b.timeSlot}</p>
              </div>
              <div class="grid-col-full">
                <span class="text-xs text-muted">Venue</span>
                <p class="text-sm mb-0">${PulseUtils.escapeHtml(b.venue)}, ${PulseUtils.escapeHtml(b.city)}</p>
              </div>
            </div>
          </div>

          <div class="appointment-footer">
            ${!isCancelled ? `
              <button type="button" class="btn btn-xs btn-outline" 
                      onclick="PulseBookings.openPassById('${b.id}')">
                <i class="fa-solid fa-id-card me-1"></i> View / Print Pass
              </button>
              <button type="button" class="btn btn-xs btn-outline-danger" 
                      onclick="PulseBookings.cancelBooking('${b.id}')">
                <i class="fa-solid fa-ban me-1"></i> Cancel
              </button>
            ` : `
              <span class="text-xs text-muted">Cancelled on ${PulseUtils.formatDate(b.cancelledAt)}</span>
            `}
          </div>
        </div>
      `;
    }).join('');
  }

  function openPassById(bookingId) {
    const booking = PulseStorage.getBookingById(bookingId);
    if (booking) {
      displayAppointmentPass(booking);
    }
  }

  return {
    init,
    openBookingModal,
    displayAppointmentPass,
    cancelBooking,
    printPass,
    openPassById,
    renderMyAppointments
  };
})();

window.PulseBookings = PulseBookings;
