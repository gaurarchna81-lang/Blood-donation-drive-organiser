/**
 * PulseConnect - Live Blood Inventory Management Dashboard (inventory.js)
 * 
 * Group Member Responsibility: Member 4 (Organizer & Emergency Management)
 * 
 * Implements:
 * - Real-time stock status monitoring for all 8 blood groups
 * - Visual color-coded thresholds:
 *     * Critical: 0 – 5 units (Red)
 *     * Moderate: 6 – 15 units (Amber)
 *     * Sufficient: > 15 units (Green)
 * - Interactive Administrative Stock Controls (Add, Dispatch, Set Units)
 * - Persistent audit transaction log in localStorage
 * - Automatic status recalculation and animated progress indicators
 * - Prominent simulation and educational disclaimer
 */

const PulseInventory = (function () {
  'use strict';

  const TX_KEY = 'pulseconnect_inventory_tx_log';
  const MAX_CAPACITY_SCALE = 40; // Max units for full 100% progress bar visualization

  /**
   * Initialize module
   */
  function init() {
    renderInventoryCards();
    renderInventorySummary();
    populateAdminDropdown();
    renderTransactionLog();
    attachAdminFormListener();
    attachStorageListener();
  }

  /**
   * Central storage event listener
   */
  function attachStorageListener() {
    window.addEventListener('pulse_data_changed', (e) => {
      if (e.detail.key === PulseStorage.KEYS.INVENTORY || e.detail.key === 'all') {
        renderInventoryCards();
        renderInventorySummary();
      }
    });
  }

  /**
   * Render 8 blood group inventory cards
   */
  function renderInventoryCards() {
    const container = document.getElementById('inventory-cards-grid');
    if (!container) return;

    const inventory = PulseStorage.getInventory();

    container.innerHTML = inventory.map(item => {
      const units = item.units || 0;
      let badgeClass = 'badge-success';
      let barClass = 'bg-success';
      let statusText = 'Sufficient';
      let icon = 'fa-circle-check';

      if (units <= 5) {
        badgeClass = 'badge-danger';
        barClass = 'bg-danger';
        statusText = 'Critical Shortage';
        icon = 'fa-triangle-exclamation';
      } else if (units <= 15) {
        badgeClass = 'badge-warning';
        barClass = 'bg-warning';
        statusText = 'Moderate Stock';
        icon = 'fa-triangle-exclamation';
      }

      const percent = Math.min(100, Math.round((units / MAX_CAPACITY_SCALE) * 100));

      return `
        <div class="inventory-card ${units <= 5 ? 'card-critical animate-pulse-border' : ''}">
          <div class="inventory-card-top">
            <div class="inv-group-circle">${item.bloodGroup}</div>
            <span class="badge ${badgeClass}">
              <i class="fa-solid ${icon} me-1"></i> ${statusText}
            </span>
          </div>

          <div class="inventory-card-count">
            <span class="inv-units-number">${units}</span>
            <span class="inv-units-label">Units Available</span>
          </div>

          <div class="inv-meter-wrap">
            <div class="d-flex justify-content-between text-xs text-muted mb-1">
              <span>Reserve Level</span>
              <span>${percent}% of target reserve</span>
            </div>
            <div class="progress">
              <div class="progress-bar ${barClass}" 
                   style="width: ${percent}%;" 
                   role="progressbar" 
                   aria-valuenow="${percent}" 
                   aria-valuemin="0" 
                   aria-valuemax="100">
              </div>
            </div>
          </div>

          <div class="inventory-card-footer">
            <span class="text-xs text-muted">
              Updated: ${PulseUtils.formatDate(item.lastUpdated)}
            </span>
            <button type="button" class="btn btn-xs btn-outline" 
                    onclick="PulseInventory.quickAdjust('${item.bloodGroup}', 1)"
                    title="Add 1 unit to stock">
              <i class="fa-solid fa-plus"></i> 1
            </button>
            <button type="button" class="btn btn-xs btn-outline-danger" 
                    onclick="PulseInventory.quickAdjust('${item.bloodGroup}', -1)"
                    title="Dispatch 1 unit" ${units === 0 ? 'disabled' : ''}>
              <i class="fa-solid fa-minus"></i> 1
            </button>
          </div>
        </div>
      `;
    }).join('');
  }

  /**
   * Render total inventory metrics
   */
  function renderInventorySummary() {
    const inventory = PulseStorage.getInventory();
    const totalUnits = inventory.reduce((sum, i) => sum + (i.units || 0), 0);
    const criticalCount = inventory.filter(i => i.status === 'Critical' || (i.units <= 5)).length;
    const moderateCount = inventory.filter(i => i.status === 'Moderate' || (i.units > 5 && i.units <= 15)).length;
    const sufficientCount = inventory.filter(i => i.status === 'Sufficient' || (i.units > 15)).length;

    const elTotal = document.getElementById('inv-stat-total-units');
    const elCritical = document.getElementById('inv-stat-critical-count');
    const elModerate = document.getElementById('inv-stat-moderate-count');
    const elSufficient = document.getElementById('inv-stat-sufficient-count');

    if (elTotal) elTotal.textContent = totalUnits;
    if (elCritical) elCritical.textContent = criticalCount;
    if (elModerate) elModerate.textContent = moderateCount;
    if (elSufficient) elSufficient.textContent = sufficientCount;
  }

  /**
   * Populate group dropdown in Admin controls
   */
  function populateAdminDropdown() {
    const select = document.getElementById('inv-admin-blood-group');
    if (!select) return;

    const groups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
    select.innerHTML = groups.map(g => `<option value="${g}">${g}</option>`).join('');
  }

  /**
   * Attach admin inventory form listener
   */
  function attachAdminFormListener() {
    const form = document.getElementById('inv-admin-control-form');
    if (!form) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      handleAdminStockAdjustment(form);
    });
  }

  /**
   * Handle stock adjustment from admin panel
   */
  function handleAdminStockAdjustment(form) {
    const bloodGroup = form['bloodGroup']?.value;
    const action = form['action']?.value; // 'add', 'remove', 'set'
    const units = parseInt(form['units']?.value, 10);
    const note = form['note']?.value?.trim() || 'Manual Admin Stock Adjustment';

    if (!bloodGroup || isNaN(units) || units < 0) {
      PulseUtils.showToast('Please specify a valid blood group and positive unit quantity.', 'error');
      return;
    }

    let delta = units;
    let isAbsolute = false;

    if (action === 'remove') {
      delta = -units;
    } else if (action === 'set') {
      delta = units;
      isAbsolute = true;
    }

    const success = PulseStorage.updateInventoryGroup(bloodGroup, delta, isAbsolute);
    if (success) {
      // Record transaction
      recordTransaction({
        id: PulseUtils.generateId('TX'),
        bloodGroup,
        action,
        units,
        note,
        timestamp: new Date().toISOString()
      });

      form.reset();
      populateAdminDropdown();
      renderTransactionLog();
      PulseUtils.showToast(`Stock for ${bloodGroup} updated successfully (${action.toUpperCase()} ${units} units).`, 'success');
    } else {
      PulseUtils.showToast('Failed to update inventory.', 'error');
    }
  }

  /**
   * Quick adjust stock (+1 or -1) from card buttons
   */
  function quickAdjust(bloodGroup, delta) {
    const success = PulseStorage.updateInventoryGroup(bloodGroup, delta, false);
    if (success) {
      recordTransaction({
        id: PulseUtils.generateId('TX'),
        bloodGroup,
        action: delta > 0 ? 'add' : 'remove',
        units: Math.abs(delta),
        note: delta > 0 ? 'Direct Quick Inflow (+1)' : 'Direct Outflow / Transfusion (-1)',
        timestamp: new Date().toISOString()
      });
      renderTransactionLog();
      PulseUtils.showToast(`${delta > 0 ? 'Added' : 'Dispatched'} 1 unit for ${bloodGroup}.`, 'info', 2000);
    }
  }

  /**
   * Record inventory transaction in localStorage
   */
  function recordTransaction(tx) {
    try {
      const data = localStorage.getItem(TX_KEY);
      const list = data ? JSON.parse(data) : [];
      list.unshift(tx);
      // Keep recent 15 transactions
      localStorage.setItem(TX_KEY, JSON.stringify(list.slice(0, 15)));
    } catch (e) {
      console.error('Failed to log tx:', e);
    }
  }

  function getTransactions() {
    try {
      const data = localStorage.getItem(TX_KEY);
      return data ? JSON.parse(data) : [
        { id: 'TX-2026-101', bloodGroup: 'O-', action: 'remove', units: 2, note: 'Emergency dispatch to Apollo Children Hospital', timestamp: '2026-11-16T22:35:00Z' },
        { id: 'TX-2026-102', bloodGroup: 'A+', action: 'add', units: 10, note: 'Batch intake from Youth Red Cross Camp', timestamp: '2026-11-16T15:20:00Z' },
        { id: 'TX-2026-103', bloodGroup: 'B+', action: 'add', units: 8, note: 'Intake from Rotary Lifeline Drive', timestamp: '2026-11-15T18:00:00Z' }
      ];
    } catch (e) {
      return [];
    }
  }

  /**
   * Render audit transaction log table
   */
  function renderTransactionLog() {
    const tbody = document.getElementById('inv-transaction-log-body');
    if (!tbody) return;

    const list = getTransactions();
    if (list.length === 0) {
      tbody.innerHTML = '<tr><td colspan="5" class="text-center text-muted py-3">No inventory transactions logged yet.</td></tr>';
      return;
    }

    tbody.innerHTML = list.map(tx => {
      let badgeClass = 'badge-success';
      let actionLabel = '+ Added';

      if (tx.action === 'remove') {
        badgeClass = 'badge-danger';
        actionLabel = '- Dispatched';
      } else if (tx.action === 'set') {
        badgeClass = 'badge-primary';
        actionLabel = 'Stock Reset';
      }

      return `
        <tr>
          <td><span class="text-xs text-muted font-mono">${tx.id}</span></td>
          <td><strong>${tx.bloodGroup}</strong></td>
          <td><span class="badge ${badgeClass}">${actionLabel} (${tx.units} Units)</span></td>
          <td><span class="text-xs">${PulseUtils.escapeHtml(tx.note)}</span></td>
          <td><span class="text-xs text-muted">${PulseUtils.formatDate(tx.timestamp)}</span></td>
        </tr>
      `;
    }).join('');
  }

  return {
    init,
    quickAdjust,
    renderInventoryCards,
    renderInventorySummary,
    renderTransactionLog
  };
})();

window.PulseInventory = PulseInventory;
