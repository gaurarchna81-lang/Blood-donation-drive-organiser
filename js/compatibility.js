/**
 * PulseConnect - Blood Group Compatibility Explorer (compatibility.js)
 * 
 * Group Member Responsibility: Member 1 (UI and Blood Compatibility)
 * 
 * Implements standard ABO and Rh red blood cell compatibility rules:
 * - O-: Universal Red Blood Cell Donor (can donate to all, can only receive from O-)
 * - AB+: Universal Red Blood Cell Recipient (can receive from all, can only donate to AB+)
 * Includes interactive selection, visual matrix table, antigen/antibody science summary,
 * and medical crossmatch disclaimer.
 */

const PulseCompatibility = (function () {
  'use strict';

  // Complete biological compatibility data for Red Blood Cells
  const BLOOD_DATA = {
    'O-': {
      group: 'O-',
      antigens: 'None',
      antibodies: 'Anti-A and Anti-B',
      rhFactor: 'Negative',
      canDonateTo: ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'],
      canReceiveFrom: ['O-'],
      badge: 'Universal RBC Donor',
      description: 'O- Negative blood has neither A nor B antigens, and lacks Rh factor, making it safe for nearly any recipient in urgent trauma situations.'
    },
    'O+': {
      group: 'O+',
      antigens: 'Rh antigen only',
      antibodies: 'Anti-A and Anti-B',
      rhFactor: 'Positive',
      canDonateTo: ['O+', 'A+', 'B+', 'AB+'],
      canReceiveFrom: ['O+', 'O-'],
      badge: 'Most Common Donor',
      description: 'O+ is one of the most transfused blood groups. It can safely donate to all Rh-positive individuals.'
    },
    'A-': {
      group: 'A-',
      antigens: 'A antigen',
      antibodies: 'Anti-B',
      rhFactor: 'Negative',
      canDonateTo: ['A-', 'A+', 'AB-', 'AB+'],
      canReceiveFrom: ['A-', 'O-'],
      badge: 'Crucial Negative Group',
      description: 'A- individuals can give red blood cells to both A and AB recipients, regardless of their Rh status.'
    },
    'A+': {
      group: 'A+',
      antigens: 'A and Rh antigens',
      antibodies: 'Anti-B',
      rhFactor: 'Positive',
      canDonateTo: ['A+', 'AB+'],
      canReceiveFrom: ['A+', 'A-', 'O+', 'O-'],
      badge: 'High Demand',
      description: 'A+ is one of the most prevalent blood groups. Recipients can receive red blood cells from A and O donors.'
    },
    'B-': {
      group: 'B-',
      antigens: 'B antigen',
      antibodies: 'Anti-A',
      rhFactor: 'Negative',
      canDonateTo: ['B-', 'B+', 'AB-', 'AB+'],
      canReceiveFrom: ['B-', 'O-'],
      badge: 'Rare Group',
      description: 'Less than 2% of the global population has B- blood. Dedicated B- donors are essential for specialized care.'
    },
    'B+': {
      group: 'B+',
      antigens: 'B and Rh antigens',
      antibodies: 'Anti-A',
      rhFactor: 'Positive',
      canDonateTo: ['B+', 'AB+'],
      canReceiveFrom: ['B+', 'B-', 'O+', 'O-'],
      badge: 'Common Group',
      description: 'B+ donors are vital for surgical reserves and chronic conditions like Thalassemia and sickle cell disease.'
    },
    'AB-': {
      group: 'AB-',
      antigens: 'A and B antigens',
      antibodies: 'None',
      rhFactor: 'Negative',
      canDonateTo: ['AB-', 'AB+'],
      canReceiveFrom: ['AB-', 'A-', 'B-', 'O-'],
      badge: 'Rarest Blood Group',
      description: 'AB- is the rarest blood type (<1% of population). AB- plasma is universally accepted, while RBCs can be received from all negative groups.'
    },
    'AB+': {
      group: 'AB+',
      antigens: 'A, B, and Rh antigens',
      antibodies: 'None',
      rhFactor: 'Positive',
      canDonateTo: ['AB+'],
      canReceiveFrom: ['AB+', 'AB-', 'A+', 'A-', 'B+', 'B-', 'O+', 'O-'],
      badge: 'Universal RBC Recipient',
      description: 'AB+ individuals can safely receive red blood cells from any blood group because their blood does not contain Anti-A, Anti-B, or Anti-Rh antibodies.'
    }
  };

  const ALL_GROUPS = ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'];
  let currentSelectedGroup = 'O+';

  /**
   * Check if donorGroup can donate RBC to recipientGroup
   */
  function isCompatible(donorGroup, recipientGroup) {
    const data = BLOOD_DATA[donorGroup];
    return data ? data.canDonateTo.includes(recipientGroup) : false;
  }

  /**
   * Initialize module DOM listeners and render UI
   */
  function init() {
    renderGroupSelector();
    renderCompatibilityDetails(currentSelectedGroup);
    renderMatrixTable();
  }

  /**
   * Render the 8 selectable blood group cards
   */
  function renderGroupSelector() {
    const container = document.getElementById('compatibility-group-selector');
    if (!container) return;

    container.innerHTML = ALL_GROUPS.map(grp => {
      const isSelected = grp === currentSelectedGroup;
      const isUniversal = grp === 'O-' || grp === 'AB+';
      return `
        <button type="button" 
                class="compat-card ${isSelected ? 'active' : ''} ${isUniversal ? 'special-group' : ''}" 
                data-group="${grp}"
                aria-pressed="${isSelected}">
          <div class="compat-card-badge">${grp === 'O-' ? 'Universal Donor' : grp === 'AB+' ? 'Universal Recipient' : 'Type'}</div>
          <div class="compat-card-title">${grp}</div>
          <div class="compat-card-rh">${BLOOD_DATA[grp].rhFactor}</div>
        </button>
      `;
    }).join('');

    // Attach click events
    container.querySelectorAll('.compat-card').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const grp = btn.getAttribute('data-group');
        selectGroup(grp);
      });
    });
  }

  /**
   * Select a blood group and refresh displays
   */
  function selectGroup(group) {
    if (!BLOOD_DATA[group]) return;
    currentSelectedGroup = group;

    // Update button states
    const container = document.getElementById('compatibility-group-selector');
    if (container) {
      container.querySelectorAll('.compat-card').forEach(btn => {
        const isSelected = btn.getAttribute('data-group') === group;
        btn.classList.toggle('active', isSelected);
        btn.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
      });
    }

    renderCompatibilityDetails(group);
    highlightMatrix(group);
  }

  /**
   * Render the donor and recipient compatibility panels
   */
  function renderCompatibilityDetails(group) {
    const data = BLOOD_DATA[group];
    const detailsContainer = document.getElementById('compatibility-details');
    if (!detailsContainer) return;

    const donateToHTML = ALL_GROUPS.map(grp => {
      const compatible = data.canDonateTo.includes(grp);
      return `
        <div class="compat-pill ${compatible ? 'pill-compatible' : 'pill-incompatible'}">
          <i class="fa-solid ${compatible ? 'fa-check' : 'fa-xmark'}"></i>
          <span>${grp}</span>
        </div>
      `;
    }).join('');

    const receiveFromHTML = ALL_GROUPS.map(grp => {
      const compatible = data.canReceiveFrom.includes(grp);
      return `
        <div class="compat-pill ${compatible ? 'pill-compatible' : 'pill-incompatible'}">
          <i class="fa-solid ${compatible ? 'fa-check' : 'fa-xmark'}"></i>
          <span>${grp}</span>
        </div>
      `;
    }).join('');

    detailsContainer.innerHTML = `
      <div class="compat-header-banner">
        <div class="compat-badge-large">
          <span class="blood-type-display">${data.group}</span>
          <span class="blood-meta-pill">${data.badge}</span>
        </div>
        <div class="compat-info-text">
          <p class="compat-desc">${data.description}</p>
          <div class="compat-meta-row">
            <span><strong>Antigens:</strong> ${data.antigens}</span>
            <span><strong>Antibodies in Plasma:</strong> ${data.antibodies}</span>
            <span><strong>Rh Factor:</strong> ${data.rhFactor}</span>
          </div>
        </div>
      </div>

      <div class="compat-grid-panels">
        <!-- Donate Panel -->
        <div class="compat-panel compat-panel-give">
          <div class="compat-panel-head">
            <div class="panel-icon"><i class="fa-solid fa-hand-holding-droplet"></i></div>
            <div>
              <h4>Can Donate Red Blood Cells To:</h4>
              <p class="text-muted text-sm">${data.canDonateTo.length} of 8 Blood Types</p>
            </div>
          </div>
          <div class="compat-pills-wrap">
            ${donateToHTML}
          </div>
        </div>

        <!-- Receive Panel -->
        <div class="compat-panel compat-panel-receive">
          <div class="compat-panel-head">
            <div class="panel-icon"><i class="fa-solid fa-heart-pulse"></i></div>
            <div>
              <h4>Can Receive Red Blood Cells From:</h4>
              <p class="text-muted text-sm">${data.canReceiveFrom.length} of 8 Blood Types</p>
            </div>
          </div>
          <div class="compat-pills-wrap">
            ${receiveFromHTML}
          </div>
        </div>
      </div>

      <div class="compat-disclaimer-card">
        <i class="fa-solid fa-shield-halved"></i>
        <div>
          <strong>Medical Verification Disclaimer:</strong>
          This tool illustrates standard red blood cell (RBC) ABO and Rh compatibility rules for educational and demonstrative purposes only. In actual clinical practice, blood transfusion compatibility requires thorough laboratory crossmatching, antibody screening, and verification by certified blood bank transfusion specialists.
        </div>
      </div>
    `;
  }

  /**
   * Render the full 8x8 interactive compatibility matrix table
   */
  function renderMatrixTable() {
    const tableContainer = document.getElementById('compatibility-matrix-table-wrap');
    if (!tableContainer) return;

    let headerRow = `<tr><th class="matrix-corner">Donor ↓ \\ Recipient →</th>`;
    ALL_GROUPS.forEach(g => {
      headerRow += `<th class="matrix-recipient-th" data-recip="${g}">${g}</th>`;
    });
    headerRow += `</tr>`;

    let bodyRows = '';
    ALL_GROUPS.forEach(donor => {
      let row = `<tr class="matrix-row" data-donor="${donor}"><th class="matrix-donor-th">${donor}</th>`;
      ALL_GROUPS.forEach(recipient => {
        const ok = isCompatible(donor, recipient);
        row += `
          <td class="matrix-cell ${ok ? 'cell-ok' : 'cell-no'}" 
              data-donor="${donor}" 
              data-recipient="${recipient}"
              title="${donor} can ${ok ? 'safely donate to' : 'NOT donate to'} ${recipient}">
            ${ok ? '<i class="fa-solid fa-check"></i>' : '<i class="fa-solid fa-xmark"></i>'}
          </td>
        `;
      });
      row += `</tr>`;
      bodyRows += row;
    });

    tableContainer.innerHTML = `
      <div class="table-responsive">
        <table class="compat-table">
          <thead>${headerRow}</thead>
          <tbody>${bodyRows}</tbody>
        </table>
      </div>
    `;

    highlightMatrix(currentSelectedGroup);
  }

  /**
   * Highlight the matrix row matching the selected donor group
   */
  function highlightMatrix(selectedDonor) {
    const tableContainer = document.getElementById('compatibility-matrix-table-wrap');
    if (!tableContainer) return;

    tableContainer.querySelectorAll('.matrix-row').forEach(row => {
      const isSelected = row.getAttribute('data-donor') === selectedDonor;
      row.classList.toggle('highlighted-row', isSelected);
    });
  }

  return {
    init,
    selectGroup,
    isCompatible,
    BLOOD_DATA,
    ALL_GROUPS
  };
})();

window.PulseCompatibility = PulseCompatibility;
