/**
 * PulseConnect - Central Data Storage Layer (storage.js)
 * 
 * Handles all CRUD operations against browser localStorage.
 * Group Member Responsibility: Member 4 (Organizer & Emergency Management) + Shared Integration
 * 
 * Storage Keys:
 * - pulseconnect_donors
 * - pulseconnect_camps
 * - pulseconnect_bookings
 * - pulseconnect_inventory
 * - pulseconnect_requests
 * - pulseconnect_organizers
 * - pulseconnect_settings
 */

const PulseStorage = (function () {
  'use strict';

  const KEYS = {
    DONORS: 'pulseconnect_donors',
    CAMPS: 'pulseconnect_camps',
    BOOKINGS: 'pulseconnect_bookings',
    INVENTORY: 'pulseconnect_inventory',
    REQUESTS: 'pulseconnect_requests',
    ORGANIZERS: 'pulseconnect_organizers',
    SETTINGS: 'pulseconnect_settings'
  };

  // Realistic Initial Demo Camps (across colleges, hospitals, community centers, residential)
  const DEFAULT_CAMPS = [
    {
      id: 'CAMP-2026-001',
      name: 'Youth Red Cross Annual Mega Blood Drive',
      organizerName: 'Youth Red Cross & Tech Institute NSS',
      organizationType: 'College',
      venue: 'University Central Auditorium, North Campus',
      city: 'Mumbai',
      pinCode: '400032',
      date: '2026-11-25',
      startTime: '09:00',
      endTime: '17:00',
      totalSlots: 50,
      bookedSlots: 28,
      targetUnits: 100,
      collectedUnits: 42,
      status: 'upcoming',
      volunteersNeeded: 12,
      description: 'Annual campus-wide voluntary donation initiative in collaboration with Mumbai City Blood Centre. Free refreshment and certificate provided.',
      contactPhone: '9820112233',
      contactEmail: 'redcross@techuniv.edu.in'
    },
    {
      id: 'CAMP-2026-002',
      name: 'Metro Lifeline Hospital Community Drive',
      organizerName: 'Metro Super Specialty Blood Bank',
      organizationType: 'Hospital',
      venue: 'Block B Diagnostic Centre, Outer Ring Road',
      city: 'Bengaluru',
      pinCode: '560103',
      date: '2026-11-28',
      startTime: '08:30',
      endTime: '16:00',
      totalSlots: 40,
      bookedSlots: 35,
      targetUnits: 80,
      collectedUnits: 55,
      status: 'upcoming',
      volunteersNeeded: 8,
      description: 'Emergency reserve replenishment camp dedicated to pediatric cancer and trauma care transfusions. Supervised by licensed hematologists.',
      contactPhone: '9845012345',
      contactEmail: 'lifeline@metrohospitals.org'
    },
    {
      id: 'CAMP-2026-003',
      name: 'Rotary Club Community Life Saver Camp',
      organizerName: 'Rotary Club Central',
      organizationType: 'Community',
      venue: 'Community Cultural Hall, Sector 14',
      city: 'New Delhi',
      pinCode: '110001',
      date: '2026-12-02',
      startTime: '10:00',
      endTime: '18:00',
      totalSlots: 60,
      bookedSlots: 45,
      targetUnits: 120,
      collectedUnits: 65,
      status: 'upcoming',
      volunteersNeeded: 15,
      description: 'Neighborhood blood donation camp promoting rare blood group awareness and voluntary non-remunerated donations.',
      contactPhone: '9811098765',
      contactEmail: 'contact@rotarycentraldelhi.org'
    },
    {
      id: 'CAMP-2026-004',
      name: 'Greenwood Heights Residents Welfare Drive',
      organizerName: 'Greenwood Heights RWA',
      organizationType: 'Residential',
      venue: 'Clubhouse Banquet Hall, Greenwood Residency, Wakad',
      city: 'Pune',
      pinCode: '411057',
      date: '2026-12-05',
      startTime: '09:00',
      endTime: '15:30',
      totalSlots: 35,
      bookedSlots: 35,
      targetUnits: 60,
      collectedUnits: 40,
      status: 'full',
      volunteersNeeded: 6,
      description: 'Gated community blood drive with mobile blood bus collection facility. All family members welcome for preliminary Hb screening.',
      contactPhone: '9764011223',
      contactEmail: 'rwa@greenwoodheights.in'
    },
    {
      id: 'CAMP-2026-005',
      name: 'TechPark IT Corridor Corporate Life Connect',
      organizerName: 'TechPark CSR Foundation & Rotary',
      organizationType: 'Community',
      venue: 'Main Atrium, Cyber Gateway, HITEC City',
      city: 'Hyderabad',
      pinCode: '500081',
      date: '2026-12-10',
      startTime: '10:00',
      endTime: '17:30',
      totalSlots: 75,
      bookedSlots: 30,
      targetUnits: 150,
      collectedUnits: 45,
      status: 'upcoming',
      volunteersNeeded: 20,
      description: 'Corporate employee voluntary donation drive in association with State Blood Transfusion Council. Fast-track pre-screening desks.',
      contactPhone: '9989012345',
      contactEmail: 'csr@techparkhyderabad.com'
    },
    {
      id: 'CAMP-2026-006',
      name: 'Seva Bharati Humanitarian Blood Donation Camp',
      organizerName: 'Seva Bharati Youth Wing',
      organizationType: 'Community',
      venue: 'Tagore Memorial Hall, Ellisbridge',
      city: 'Ahmedabad',
      pinCode: '380006',
      date: '2026-12-15',
      startTime: '08:00',
      endTime: '14:00',
      totalSlots: 45,
      bookedSlots: 15,
      targetUnits: 90,
      collectedUnits: 20,
      status: 'upcoming',
      volunteersNeeded: 10,
      description: 'Dedicated to supporting Thalassemia patients requiring recurring blood transfusions. Donor health checkup included.',
      contactPhone: '9825098765',
      contactEmail: 'sevabharati.ahmedabad@gmail.com'
    }
  ];

  // Realistic Initial Demo Donors (with privacy-masked contact info for public display)
  const DEFAULT_DONORS = [
    {
      id: 'DNR-2026-101',
      name: 'Aarav Sharma',
      email: 'aarav.sharma@example.com',
      phone: '9820123456',
      age: 26,
      gender: 'Male',
      bloodGroup: 'O+',
      city: 'Mumbai',
      pinCode: '400032',
      weight: 68,
      lastDonationDate: '2026-07-15',
      availabilityStatus: 'Available',
      registeredAt: '2026-08-01T10:00:00Z'
    },
    {
      id: 'DNR-2026-102',
      name: 'Pooja Iyer',
      email: 'pooja.iyer@example.com',
      phone: '9845112233',
      age: 23,
      gender: 'Female',
      bloodGroup: 'B+',
      city: 'Bengaluru',
      pinCode: '560103',
      weight: 56,
      lastDonationDate: '2026-08-10',
      availabilityStatus: 'Available',
      registeredAt: '2026-08-15T11:30:00Z'
    },
    {
      id: 'DNR-2026-103',
      name: 'Vikram Malhotra',
      email: 'vikram.m@example.com',
      phone: '9811223344',
      age: 34,
      gender: 'Male',
      bloodGroup: 'A+',
      city: 'New Delhi',
      pinCode: '110001',
      weight: 74,
      lastDonationDate: '2026-06-20',
      availabilityStatus: 'Available',
      registeredAt: '2026-07-01T09:15:00Z'
    },
    {
      id: 'DNR-2026-104',
      name: 'Sneha Kulkarni',
      email: 'sneha.k@example.com',
      phone: '9764556677',
      age: 29,
      gender: 'Female',
      bloodGroup: 'O-',
      city: 'Pune',
      pinCode: '411057',
      weight: 59,
      lastDonationDate: '2026-05-12',
      availabilityStatus: 'Available', // Universal Donor!
      registeredAt: '2026-06-01T14:20:00Z'
    },
    {
      id: 'DNR-2026-105',
      name: 'Rohan Reddy',
      email: 'rohan.reddy@example.com',
      phone: '9989667788',
      age: 28,
      gender: 'Male',
      bloodGroup: 'AB+',
      city: 'Hyderabad',
      pinCode: '500081',
      weight: 81,
      lastDonationDate: '2026-10-25',
      availabilityStatus: 'Recently Donated',
      registeredAt: '2026-09-10T16:45:00Z'
    },
    {
      id: 'DNR-2026-106',
      name: 'Ananya Patel',
      email: 'ananya.p@example.com',
      phone: '9825445566',
      age: 24,
      gender: 'Female',
      bloodGroup: 'A-',
      city: 'Ahmedabad',
      pinCode: '380006',
      weight: 54,
      lastDonationDate: '2026-07-02',
      availabilityStatus: 'Available',
      registeredAt: '2026-08-20T12:00:00Z'
    },
    {
      id: 'DNR-2026-107',
      name: 'Karthik Raman',
      email: 'karthik.r@example.com',
      phone: '9841889900',
      age: 38,
      gender: 'Male',
      bloodGroup: 'B-',
      city: 'Bengaluru',
      pinCode: '560001',
      weight: 71,
      lastDonationDate: '2026-04-18',
      availabilityStatus: 'Available',
      registeredAt: '2026-05-10T08:30:00Z'
    },
    {
      id: 'DNR-2026-108',
      name: 'Meera Chawla',
      email: 'meera.c@example.com',
      phone: '9818990011',
      age: 31,
      gender: 'Female',
      bloodGroup: 'AB-',
      city: 'New Delhi',
      pinCode: '110016',
      weight: 62,
      lastDonationDate: '2026-09-01',
      availabilityStatus: 'Busy',
      registeredAt: '2026-09-15T15:10:00Z'
    }
  ];

  // Initial Simulated Blood Inventory for 8 Blood Groups
  // Rules: Critical: 0-5 units | Moderate: 6-15 units | Sufficient: >15 units
  const DEFAULT_INVENTORY = [
    { bloodGroup: 'A+', units: 24, status: 'Sufficient', lastUpdated: '2026-11-16T18:00:00Z' },
    { bloodGroup: 'A-', units: 8, status: 'Moderate', lastUpdated: '2026-11-16T18:00:00Z' },
    { bloodGroup: 'B+', units: 28, status: 'Sufficient', lastUpdated: '2026-11-16T18:00:00Z' },
    { bloodGroup: 'B-', units: 5, status: 'Critical', lastUpdated: '2026-11-16T18:00:00Z' },
    { bloodGroup: 'AB+', units: 19, status: 'Sufficient', lastUpdated: '2026-11-16T18:00:00Z' },
    { bloodGroup: 'AB-', units: 3, status: 'Critical', lastUpdated: '2026-11-16T18:00:00Z' },
    { bloodGroup: 'O+', units: 32, status: 'Sufficient', lastUpdated: '2026-11-16T18:00:00Z' },
    { bloodGroup: 'O-', units: 4, status: 'Critical', lastUpdated: '2026-11-16T18:00:00Z' }
  ];

  // Sample Emergency SOS Requests
  const DEFAULT_REQUESTS = [
    {
      id: 'SOS-2026-901',
      patientName: 'Master Devansh Roy (Age 8)',
      bloodGroup: 'O-',
      unitsRequired: 2,
      hospitalName: 'Apollo Children Hospital, Emergency Trauma ICU',
      city: 'Mumbai',
      pinCode: '400032',
      urgency: 'Critical',
      requiredByDate: '2026-11-18',
      contactPerson: 'Dr. S. Nair / Medical Social Worker',
      contactPhone: '9820099887',
      status: 'Pending',
      createdAt: '2026-11-16T22:30:00Z',
      notes: 'Emergency pediatric surgery following roadside accident. Immediate O- negative packed red cells needed.'
    },
    {
      id: 'SOS-2026-902',
      patientName: 'Sunita Deshmukh',
      bloodGroup: 'B-',
      unitsRequired: 3,
      hospitalName: 'Fortis Memorial Research Institute',
      city: 'Pune',
      pinCode: '411057',
      urgency: 'High',
      requiredByDate: '2026-11-19',
      contactPerson: 'Rajesh Deshmukh (Spouse)',
      contactPhone: '9764088776',
      status: 'Pending',
      createdAt: '2026-11-16T19:15:00Z',
      notes: 'Scheduled high-risk cardiac bypass surgery. Rare B- negative units needed as surgical standby.'
    },
    {
      id: 'SOS-2026-903',
      patientName: 'Rameshwar Prasad',
      bloodGroup: 'AB-',
      unitsRequired: 1,
      hospitalName: 'AIIMS Trauma Centre',
      city: 'New Delhi',
      pinCode: '110001',
      urgency: 'High',
      requiredByDate: '2026-11-20',
      contactPerson: 'Alok Prasad (Son)',
      contactPhone: '9811055443',
      status: 'Donor Found',
      createdAt: '2026-11-15T14:00:00Z',
      notes: 'Oncology patient requiring platelet & red cell transfusion support.'
    },
    {
      id: 'SOS-2026-904',
      patientName: 'Kavita Sundaram',
      bloodGroup: 'A-',
      unitsRequired: 2,
      hospitalName: 'Manipal Hospital, Old Airport Road',
      city: 'Bengaluru',
      pinCode: '560103',
      urgency: 'Moderate',
      requiredByDate: '2026-11-21',
      contactPerson: 'Girish Sundaram',
      contactPhone: '9845033221',
      status: 'Fulfilled',
      createdAt: '2026-11-14T10:00:00Z',
      notes: 'Maternity emergency resolved with donor support. Units transfused successfully.'
    }
  ];

  // Sample Confirmed Bookings
  const DEFAULT_BOOKINGS = [
    {
      id: 'BK-2026-7841',
      donorName: 'Aarav Sharma',
      donorEmail: 'aarav.sharma@example.com',
      donorPhone: '9820123456',
      bloodGroup: 'O+',
      campId: 'CAMP-2026-001',
      campName: 'Youth Red Cross Annual Mega Blood Drive',
      venue: 'University Central Auditorium, North Campus',
      date: '2026-11-25',
      timeSlot: '10:00 AM',
      status: 'Confirmed',
      bookedAt: '2026-11-16T12:00:00Z'
    },
    {
      id: 'BK-2026-7842',
      donorName: 'Pooja Iyer',
      donorEmail: 'pooja.iyer@example.com',
      donorPhone: '9845112233',
      bloodGroup: 'B+',
      campId: 'CAMP-2026-002',
      campName: 'Metro Lifeline Hospital Community Drive',
      venue: 'Block B Diagnostic Centre, Outer Ring Road',
      date: '2026-11-28',
      timeSlot: '11:30 AM',
      status: 'Confirmed',
      bookedAt: '2026-11-16T14:30:00Z'
    }
  ];

  // Sample Registered Organizers
  const DEFAULT_ORGANIZERS = [
    {
      id: 'ORG-01',
      organizationName: 'Youth Red Cross & Tech Institute NSS',
      organizerName: 'Prof. S. K. Banerjee',
      email: 'redcross@techuniv.edu.in',
      phone: '9820112233',
      city: 'Mumbai',
      registeredAt: '2026-01-10'
    },
    {
      id: 'ORG-02',
      organizationName: 'Metro Super Specialty Blood Bank',
      organizerName: 'Dr. Radhika Sen',
      email: 'lifeline@metrohospitals.org',
      phone: '9845012345',
      city: 'Bengaluru',
      registeredAt: '2026-02-15'
    }
  ];

  // Default App Settings
  const DEFAULT_SETTINGS = {
    theme: 'light',
    inventoryNotifications: true,
    lastBackup: null,
    version: '1.0.0'
  };

  /**
   * Safe JSON parse with fallback
   */
  function safeParse(jsonString, fallback) {
    if (!jsonString) return fallback;
    try {
      return JSON.parse(jsonString);
    } catch (e) {
      console.error('[PulseConnect Storage] Error parsing JSON:', e);
      return fallback;
    }
  }

  /**
   * Safe JSON stringify
   */
  function safeStringify(data) {
    try {
      return JSON.stringify(data);
    } catch (e) {
      console.error('[PulseConnect Storage] Error stringifying JSON:', e);
      return null;
    }
  }

  /**
   * Initialize all default keys if not present
   * Never overwrites existing user data on page refresh
   */
  function initStorage() {
    try {
      if (!localStorage.getItem(KEYS.CAMPS)) {
        localStorage.setItem(KEYS.CAMPS, safeStringify(DEFAULT_CAMPS));
      }
      if (!localStorage.getItem(KEYS.DONORS)) {
        localStorage.setItem(KEYS.DONORS, safeStringify(DEFAULT_DONORS));
      }
      if (!localStorage.getItem(KEYS.INVENTORY)) {
        localStorage.setItem(KEYS.INVENTORY, safeStringify(DEFAULT_INVENTORY));
      }
      if (!localStorage.getItem(KEYS.REQUESTS)) {
        localStorage.setItem(KEYS.REQUESTS, safeStringify(DEFAULT_REQUESTS));
      }
      if (!localStorage.getItem(KEYS.BOOKINGS)) {
        localStorage.setItem(KEYS.BOOKINGS, safeStringify(DEFAULT_BOOKINGS));
      }
      if (!localStorage.getItem(KEYS.ORGANIZERS)) {
        localStorage.setItem(KEYS.ORGANIZERS, safeStringify(DEFAULT_ORGANIZERS));
      }
      if (!localStorage.getItem(KEYS.SETTINGS)) {
        localStorage.setItem(KEYS.SETTINGS, safeStringify(DEFAULT_SETTINGS));
      }
      console.log('[PulseConnect Storage] Storage initialized successfully.');
    } catch (err) {
      console.error('[PulseConnect Storage] LocalStorage initialization failed:', err);
    }
  }

  /**
   * Notify app of data change
   */
  function notifyChange(key, action, item) {
    window.dispatchEvent(
      new CustomEvent('pulse_data_changed', {
        detail: { key, action, item, timestamp: Date.now() }
      })
    );
  }

  // --- Generic Storage Get/Set ---
  function getItems(key) {
    try {
      const data = localStorage.getItem(key);
      return safeParse(data, []);
    } catch (e) {
      return [];
    }
  }

  function saveItems(key, items) {
    try {
      const serialized = safeStringify(items);
      if (serialized !== null) {
        localStorage.setItem(key, serialized);
        notifyChange(key, 'save', items);
        return true;
      }
      return false;
    } catch (e) {
      console.error(`[PulseConnect Storage] Failed to save key "${key}":`, e);
      return false;
    }
  }

  // --- Specific Entity Handlers ---

  // Camps
  function getCamps() {
    return getItems(KEYS.CAMPS);
  }

  function getCampById(id) {
    return getCamps().find(c => c.id === id) || null;
  }

  function saveCamp(camp) {
    const camps = getCamps();
    const existingIndex = camps.findIndex(c => c.id === camp.id);
    if (existingIndex >= 0) {
      camps[existingIndex] = camp;
    } else {
      camps.unshift(camp);
    }
    const success = saveItems(KEYS.CAMPS, camps);
    if (success) notifyChange(KEYS.CAMPS, existingIndex >= 0 ? 'update' : 'create', camp);
    return success;
  }

  function deleteCamp(id) {
    const camps = getCamps().filter(c => c.id !== id);
    const success = saveItems(KEYS.CAMPS, camps);
    if (success) notifyChange(KEYS.CAMPS, 'delete', { id });
    return success;
  }

  // Donors
  function getDonors() {
    return getItems(KEYS.DONORS);
  }

  function getDonorById(id) {
    return getDonors().find(d => d.id === id) || null;
  }

  function findDonorByEmailOrPhone(email, phone) {
    const donors = getDonors();
    const cleanEmail = email ? email.trim().toLowerCase() : '';
    const cleanPhone = phone ? phone.trim().replace(/\D/g, '') : '';

    return donors.find(d => {
      const dEmail = d.email ? d.email.trim().toLowerCase() : '';
      const dPhone = d.phone ? d.phone.trim().replace(/\D/g, '') : '';
      return (cleanEmail && dEmail === cleanEmail) || (cleanPhone && dPhone === cleanPhone);
    }) || null;
  }

  function saveDonor(donor) {
    const donors = getDonors();
    const index = donors.findIndex(d => d.id === donor.id);
    if (index >= 0) {
      donors[index] = donor;
    } else {
      donors.unshift(donor);
    }
    const success = saveItems(KEYS.DONORS, donors);
    if (success) notifyChange(KEYS.DONORS, index >= 0 ? 'update' : 'create', donor);
    return success;
  }

  function deleteDonor(id) {
    const donors = getDonors().filter(d => d.id !== id);
    const success = saveItems(KEYS.DONORS, donors);
    if (success) notifyChange(KEYS.DONORS, 'delete', { id });
    return success;
  }

  // Bookings
  function getBookings() {
    return getItems(KEYS.BOOKINGS);
  }

  function getBookingById(id) {
    return getBookings().find(b => b.id === id) || null;
  }

  function saveBooking(booking) {
    const bookings = getBookings();
    const index = bookings.findIndex(b => b.id === booking.id);
    if (index >= 0) {
      bookings[index] = booking;
    } else {
      bookings.unshift(booking);
    }
    const success = saveItems(KEYS.BOOKINGS, bookings);
    if (success) notifyChange(KEYS.BOOKINGS, index >= 0 ? 'update' : 'create', booking);
    return success;
  }

  function deleteBooking(id) {
    const bookings = getBookings().filter(b => b.id !== id);
    const success = saveItems(KEYS.BOOKINGS, bookings);
    if (success) notifyChange(KEYS.BOOKINGS, 'delete', { id });
    return success;
  }

  // Inventory
  function getInventory() {
    const inv = getItems(KEYS.INVENTORY);
    if (!inv || inv.length === 0) return DEFAULT_INVENTORY;
    return inv;
  }

  function updateInventoryGroup(bloodGroup, deltaOrAbsolute, isAbsolute = false) {
    const inventory = getInventory();
    const item = inventory.find(i => i.bloodGroup === bloodGroup);
    if (!item) return false;

    if (isAbsolute) {
      item.units = Math.max(0, parseInt(deltaOrAbsolute, 10) || 0);
    } else {
      item.units = Math.max(0, item.units + (parseInt(deltaOrAbsolute, 10) || 0));
    }

    // Update status based on rules: Critical 0-5, Moderate 6-15, Sufficient >15
    if (item.units <= 5) {
      item.status = 'Critical';
    } else if (item.units <= 15) {
      item.status = 'Moderate';
    } else {
      item.status = 'Sufficient';
    }

    item.lastUpdated = new Date().toISOString();
    const success = saveItems(KEYS.INVENTORY, inventory);
    if (success) notifyChange(KEYS.INVENTORY, 'update', item);
    return success;
  }

  // SOS Emergency Requests
  function getRequests() {
    return getItems(KEYS.REQUESTS);
  }

  function getRequestById(id) {
    return getRequests().find(r => r.id === id) || null;
  }

  function saveRequest(request) {
    const requests = getRequests();
    const index = requests.findIndex(r => r.id === request.id);
    if (index >= 0) {
      requests[index] = request;
    } else {
      requests.unshift(request);
    }
    const success = saveItems(KEYS.REQUESTS, requests);
    if (success) notifyChange(KEYS.REQUESTS, index >= 0 ? 'update' : 'create', request);
    return success;
  }

  function deleteRequest(id) {
    const requests = getRequests().filter(r => r.id !== id);
    const success = saveItems(KEYS.REQUESTS, requests);
    if (success) notifyChange(KEYS.REQUESTS, 'delete', { id });
    return success;
  }

  // Settings
  function getSettings() {
    const data = localStorage.getItem(KEYS.SETTINGS);
    return safeParse(data, DEFAULT_SETTINGS);
  }

  function saveSettings(settings) {
    const current = getSettings();
    const updated = { ...current, ...settings };
    const success = saveItems(KEYS.SETTINGS, updated);
    if (success) notifyChange(KEYS.SETTINGS, 'update', updated);
    return success;
  }

  // System Stats calculation
  function getLiveMetrics() {
    const donors = getDonors();
    const camps = getCamps();
    const bookings = getBookings();
    const requests = getRequests();
    const inventory = getInventory();

    const totalDonors = donors.length;
    const totalCamps = camps.length;
    const successfulAppointments = bookings.filter(b => b.status === 'Confirmed' || b.status === 'Completed').length;
    const activeRequests = requests.filter(r => r.status === 'Pending' || r.status === 'Donor Found').length;
    const totalInventoryUnits = inventory.reduce((sum, item) => sum + (item.units || 0), 0);
    const criticalStockGroups = inventory.filter(i => i.status === 'Critical').length;

    return {
      totalDonors,
      totalCamps,
      successfulAppointments,
      activeRequests,
      totalInventoryUnits,
      criticalStockGroups
    };
  }

  // Reset to default demo data
  function resetDemoData() {
    try {
      localStorage.setItem(KEYS.CAMPS, safeStringify(DEFAULT_CAMPS));
      localStorage.setItem(KEYS.DONORS, safeStringify(DEFAULT_DONORS));
      localStorage.setItem(KEYS.INVENTORY, safeStringify(DEFAULT_INVENTORY));
      localStorage.setItem(KEYS.REQUESTS, safeStringify(DEFAULT_REQUESTS));
      localStorage.setItem(KEYS.BOOKINGS, safeStringify(DEFAULT_BOOKINGS));
      localStorage.setItem(KEYS.ORGANIZERS, safeStringify(DEFAULT_ORGANIZERS));
      localStorage.setItem(KEYS.SETTINGS, safeStringify(DEFAULT_SETTINGS));
      notifyChange('all', 'reset', null);
      return true;
    } catch (e) {
      console.error('[PulseConnect Storage] Failed to reset demo data:', e);
      return false;
    }
  }

  // Export full database as JSON
  function exportDataAsJSON() {
    const payload = {
      pulseconnect_version: '1.0.0',
      exportedAt: new Date().toISOString(),
      data: {
        donors: getDonors(),
        camps: getCamps(),
        bookings: getBookings(),
        inventory: getInventory(),
        requests: getRequests(),
        organizers: getItems(KEYS.ORGANIZERS),
        settings: getSettings()
      }
    };
    return JSON.stringify(payload, null, 2);
  }

  // Import JSON with validation
  function importDataFromJSON(jsonString) {
    try {
      const parsed = JSON.parse(jsonString);
      if (!parsed || !parsed.data) {
        throw new Error('Invalid PulseConnect database schema.');
      }
      const d = parsed.data;
      if (Array.isArray(d.donors)) saveItems(KEYS.DONORS, d.donors);
      if (Array.isArray(d.camps)) saveItems(KEYS.CAMPS, d.camps);
      if (Array.isArray(d.bookings)) saveItems(KEYS.BOOKINGS, d.bookings);
      if (Array.isArray(d.inventory)) saveItems(KEYS.INVENTORY, d.inventory);
      if (Array.isArray(d.requests)) saveItems(KEYS.REQUESTS, d.requests);
      if (Array.isArray(d.organizers)) saveItems(KEYS.ORGANIZERS, d.organizers);
      if (d.settings) saveItems(KEYS.SETTINGS, d.settings);

      notifyChange('all', 'import', null);
      return { success: true };
    } catch (e) {
      return { success: false, error: e.message };
    }
  }

  // Auto-init on script load
  initStorage();

  // Public API
  return {
    KEYS,
    initStorage,
    getCamps,
    getCampById,
    saveCamp,
    deleteCamp,
    getDonors,
    getDonorById,
    findDonorByEmailOrPhone,
    saveDonor,
    deleteDonor,
    getBookings,
    getBookingById,
    saveBooking,
    deleteBooking,
    getInventory,
    updateInventoryGroup,
    getRequests,
    getRequestById,
    saveRequest,
    deleteRequest,
    getSettings,
    saveSettings,
    getLiveMetrics,
    resetDemoData,
    exportDataAsJSON,
    importDataFromJSON
  };
})();

// Attach to window for global modular availability
window.PulseStorage = PulseStorage;
