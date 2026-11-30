/**
 * PulseConnect - Interactive Donor Eligibility Checker (eligibility.js)
 * 
 * Group Member Responsibility: Member 3 (Donor Registration & Eligibility)
 * 
 * Multi-step educational preliminary self-check quiz:
 * - Step 1: Age verification (illustrative range: 18 - 65 years)
 * - Step 2: Weight threshold (illustrative minimum: 50 kg)
 * - Step 3: Hemoglobin & wellness screening (clinical threshold: >= 12.5 g/dL)
 * - Step 4: Minimum donation interval (illustrative 90-day safe window)
 * - Step 5: Dynamic calculation, countdown to next eligible donation date,
 *   educational result card, and medical disclaimer.
 */

const PulseEligibility = (function () {
  'use strict';

  // Configurable illustrative criteria
  const CRITERIA = {
    MIN_AGE: 18,
    MAX_AGE: 65,
    MIN_WEIGHT_KG: 50,
    MIN_GAP_DAYS: 90
  };

  let currentStep = 1;
  const totalSteps = 4; // 4 input steps before step 5 (Result)

  const quizState = {
    age: null,
    weight: null,
    hasHbScreening: null,
    hasDonatedBefore: null,
    lastDonationDate: null
  };

  /**
   * Initialize Eligibility Quiz
   */
  function init() {
    renderStep(1);
    attachNavListeners();
  }

  /**
   * Render specific step UI
   */
  function renderStep(step) {
    currentStep = step;
    const container = document.getElementById('eligibility-step-container');
    const progressBar = document.getElementById('eligibility-progress-bar');
    const stepLabel = document.getElementById('eligibility-step-label');

    if (!container) return;

    if (progressBar) {
      const percentage = ((step - 1) / totalSteps) * 100;
      progressBar.style.width = `${percentage}%`;
    }

    if (stepLabel) {
      if (step <= totalSteps) {
        stepLabel.textContent = `Step ${step} of ${totalSteps}`;
      } else {
        stepLabel.textContent = `Preliminary Assessment Result`;
      }
    }

    let stepHTML = '';

    switch (step) {
      case 1:
        stepHTML = `
          <div class="quiz-step-card animate-fade">
            <div class="quiz-icon-circle"><i class="fa-solid fa-cake-candles"></i></div>
            <h3 class="quiz-question">What is your current age?</h3>
            <p class="quiz-hint">Illustrative safe blood donation age guideline is between ${CRITERIA.MIN_AGE} and ${CRITERIA.MAX_AGE} years.</p>
            <div class="form-group mt-4">
              <label for="quiz-input-age" class="form-label">Enter your age (in years)</label>
              <input type="number" id="quiz-input-age" class="form-control form-control-lg text-center" 
                     placeholder="e.g. 24" min="10" max="100" value="${quizState.age || ''}">
              <div class="form-feedback" id="quiz-feedback-age"></div>
            </div>
            <div class="quiz-quick-select mt-3">
              <span class="text-xs text-muted me-2">Quick Pick:</span>
              <button type="button" class="btn btn-xs btn-outline" onclick="PulseEligibility.setQuickAge(19)">19 yrs</button>
              <button type="button" class="btn btn-xs btn-outline" onclick="PulseEligibility.setQuickAge(25)">25 yrs</button>
              <button type="button" class="btn btn-xs btn-outline" onclick="PulseEligibility.setQuickAge(32)">32 yrs</button>
              <button type="button" class="btn btn-xs btn-outline" onclick="PulseEligibility.setQuickAge(45)">45 yrs</button>
            </div>
          </div>
        `;
        break;

      case 2:
        stepHTML = `
          <div class="quiz-step-card animate-fade">
            <div class="quiz-icon-circle"><i class="fa-solid fa-weight-scale"></i></div>
            <h3 class="quiz-question">What is your body weight?</h3>
            <p class="quiz-hint">Standard blood safety protocols require donors to weigh at least ${CRITERIA.MIN_WEIGHT_KG} kg to safeguard donor blood volume recovery.</p>
            <div class="form-group mt-4">
              <label for="quiz-input-weight" class="form-label">Enter your weight (in kg)</label>
              <input type="number" id="quiz-input-weight" class="form-control form-control-lg text-center" 
                     placeholder="e.g. 62" min="30" max="200" step="0.5" value="${quizState.weight || ''}">
              <div class="form-feedback" id="quiz-feedback-weight"></div>
            </div>
            <div class="quiz-quick-select mt-3">
              <span class="text-xs text-muted me-2">Quick Pick:</span>
              <button type="button" class="btn btn-xs btn-outline" onclick="PulseEligibility.setQuickWeight(52)">52 kg</button>
              <button type="button" class="btn btn-xs btn-outline" onclick="PulseEligibility.setQuickWeight(65)">65 kg</button>
              <button type="button" class="btn btn-xs btn-outline" onclick="PulseEligibility.setQuickWeight(75)">75 kg</button>
            </div>
          </div>
        `;
        break;

      case 3:
        stepHTML = `
          <div class="quiz-step-card animate-fade">
            <div class="quiz-icon-circle"><i class="fa-solid fa-droplet"></i></div>
            <h3 class="quiz-question">Hemoglobin & General Wellness</h3>
            <p class="quiz-hint">Blood centres require hemoglobin levels of at least 12.5 g/dL and good overall health (no active fever, cold, or recent major surgery).</p>
            <div class="quiz-options-group mt-4">
              <label class="quiz-radio-option ${quizState.hasHbScreening === 'yes' ? 'selected' : ''}">
                <input type="radio" name="quiz-hb" value="yes" ${quizState.hasHbScreening === 'yes' ? 'checked' : ''} onchange="PulseEligibility.setHb('yes')">
                <div class="quiz-option-content">
                  <div class="quiz-option-title"><i class="fa-solid fa-circle-check text-success me-2"></i> Yes, feeling healthy & fit</div>
                  <div class="quiz-option-desc">Hemoglobin confirmed &ge; 12.5 g/dL in recent checkup, or feeling completely healthy for on-site screening.</div>
                </div>
              </label>
              <label class="quiz-radio-option ${quizState.hasHbScreening === 'no' ? 'selected' : ''}">
                <input type="radio" name="quiz-hb" value="no" ${quizState.hasHbScreening === 'no' ? 'checked' : ''} onchange="PulseEligibility.setHb('no')">
                <div class="quiz-option-content">
                  <div class="quiz-option-title"><i class="fa-solid fa-circle-xmark text-danger me-2"></i> No / Currently Unwell</div>
                  <div class="quiz-option-desc">Experiencing low hemoglobin, active fever/infection, taking prescribed antibiotics, or unwell.</div>
                </div>
              </label>
            </div>
          </div>
        `;
        break;

      case 4:
        stepHTML = `
          <div class="quiz-step-card animate-fade">
            <div class="quiz-icon-circle"><i class="fa-solid fa-calendar-check"></i></div>
            <h3 class="quiz-question">When was your last whole blood donation?</h3>
            <p class="quiz-hint">A mandatory minimum interval of 90 days (3 months) allows your bone marrow to fully replenish red blood cell and iron reserves.</p>
            
            <div class="quiz-options-group mt-4">
              <label class="quiz-radio-option ${quizState.hasDonatedBefore === 'first_time' ? 'selected' : ''}">
                <input type="radio" name="quiz-donated" value="first_time" ${quizState.hasDonatedBefore === 'first_time' ? 'checked' : ''} onchange="PulseEligibility.setDonatedType('first_time')">
                <div class="quiz-option-content">
                  <div class="quiz-option-title"><i class="fa-solid fa-seedling text-primary me-2"></i> First-Time Donor</div>
                  <div class="quiz-option-desc">I have never donated whole blood before. Ready to start my life-saving journey!</div>
                </div>
              </label>

              <label class="quiz-radio-option ${quizState.hasDonatedBefore === 'repeat' ? 'selected' : ''}">
                <input type="radio" name="quiz-donated" value="repeat" ${quizState.hasDonatedBefore === 'repeat' ? 'checked' : ''} onchange="PulseEligibility.setDonatedType('repeat')">
                <div class="quiz-option-content">
                  <div class="quiz-option-title"><i class="fa-solid fa-clock-rotate-left text-primary me-2"></i> Repeat Donor</div>
                  <div class="quiz-option-desc">I have previously donated blood and know my approximate last donation date.</div>
                </div>
              </label>
            </div>

            <div id="quiz-last-date-wrap" class="form-group mt-3" style="display: ${quizState.hasDonatedBefore === 'repeat' ? 'block' : 'none'};">
              <label for="quiz-input-last-date" class="form-label">Approximate Date of Last Blood Donation:</label>
              <input type="date" id="quiz-input-last-date" class="form-control" value="${quizState.lastDonationDate || ''}" max="${new Date().toISOString().split('T')[0]}">
              <div class="form-feedback" id="quiz-feedback-date"></div>
            </div>
          </div>
        `;
        break;

      case 5:
        // Result Step
        renderResult(container);
        return;
    }

    container.innerHTML = stepHTML;
    updateNavButtons();
  }

  function setQuickAge(val) {
    const input = document.getElementById('quiz-input-age');
    if (input) input.value = val;
    quizState.age = val;
  }

  function setQuickWeight(val) {
    const input = document.getElementById('quiz-input-weight');
    if (input) input.value = val;
    quizState.weight = val;
  }

  function setHb(val) {
    quizState.hasHbScreening = val;
    renderStep(3);
  }

  function setDonatedType(type) {
    quizState.hasDonatedBefore = type;
    if (type === 'first_time') {
      quizState.lastDonationDate = null;
    }
    renderStep(4);
  }

  function attachNavListeners() {
    const prevBtn = document.getElementById('quiz-btn-prev');
    const nextBtn = document.getElementById('quiz-btn-next');
    const resetBtn = document.getElementById('quiz-btn-reset');

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        if (currentStep > 1) {
          renderStep(currentStep - 1);
        }
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        if (validateCurrentStep()) {
          renderStep(currentStep + 1);
        }
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        resetQuiz();
      });
    }
  }

  function updateNavButtons() {
    const prevBtn = document.getElementById('quiz-btn-prev');
    const nextBtn = document.getElementById('quiz-btn-next');
    const resetBtn = document.getElementById('quiz-btn-reset');

    if (prevBtn) {
      prevBtn.style.display = currentStep > 1 && currentStep <= totalSteps ? 'inline-flex' : 'none';
    }
    if (nextBtn) {
      nextBtn.style.display = currentStep <= totalSteps ? 'inline-flex' : 'none';
      nextBtn.innerHTML = currentStep === totalSteps ? 'Calculate Eligibility <i class="fa-solid fa-wand-magic-sparkles ms-2"></i>' : 'Next Step <i class="fa-solid fa-arrow-right ms-2"></i>';
    }
    if (resetBtn) {
      resetBtn.style.display = currentStep > 1 ? 'inline-flex' : 'none';
    }
  }

  function validateCurrentStep() {
    if (currentStep === 1) {
      const input = document.getElementById('quiz-input-age');
      const val = parseInt(input ? input.value : quizState.age, 10);
      const feedback = document.getElementById('quiz-feedback-age');
      if (isNaN(val) || val <= 0) {
        if (feedback) feedback.textContent = 'Please enter a valid age.';
        return false;
      }
      quizState.age = val;
      return true;
    }

    if (currentStep === 2) {
      const input = document.getElementById('quiz-input-weight');
      const val = parseFloat(input ? input.value : quizState.weight);
      const feedback = document.getElementById('quiz-feedback-weight');
      if (isNaN(val) || val <= 0) {
        if (feedback) feedback.textContent = 'Please enter a valid weight.';
        return false;
      }
      quizState.weight = val;
      return true;
    }

    if (currentStep === 3) {
      if (!quizState.hasHbScreening) {
        PulseUtils.showToast('Please select an option regarding your health & hemoglobin status.', 'warning');
        return false;
      }
      return true;
    }

    if (currentStep === 4) {
      if (!quizState.hasDonatedBefore) {
        PulseUtils.showToast('Please select if you are a first-time or repeat donor.', 'warning');
        return false;
      }
      if (quizState.hasDonatedBefore === 'repeat') {
        const dateInput = document.getElementById('quiz-input-last-date');
        const dVal = dateInput ? dateInput.value : quizState.lastDonationDate;
        if (!dVal) {
          PulseUtils.showToast('Please provide the approximate date of your last donation.', 'warning');
          return false;
        }
        quizState.lastDonationDate = dVal;
      }
      return true;
    }

    return true;
  }

  /**
   * Render dynamic eligibility result card
   */
  function renderResult(container) {
    const reasons = [];
    let isEligible = true;
    let daysRemaining = 0;
    let nextEligibleDateStr = null;

    // 1. Age check
    if (quizState.age < CRITERIA.MIN_AGE) {
      isEligible = false;
      reasons.push(`Under minimum age requirement (Minimum: ${CRITERIA.MIN_AGE} years; current: ${quizState.age} years).`);
    } else if (quizState.age > CRITERIA.MAX_AGE) {
      isEligible = false;
      reasons.push(`Above upper limit for routine voluntary donation (${CRITERIA.MAX_AGE} years; current: ${quizState.age} years). Requires special physician sign-off.`);
    }

    // 2. Weight check
    if (quizState.weight < CRITERIA.MIN_WEIGHT_KG) {
      isEligible = false;
      reasons.push(`Body weight is below the minimum safety threshold (Minimum: ${CRITERIA.MIN_WEIGHT_KG} kg; current: ${quizState.weight} kg).`);
    }

    // 3. Health check
    if (quizState.hasHbScreening === 'no') {
      isEligible = false;
      reasons.push(`Currently unwell or experiencing sub-optimal hemoglobin level (< 12.5 g/dL).`);
    }

    // 4. Donation gap check
    if (quizState.hasDonatedBefore === 'repeat' && quizState.lastDonationDate) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const lastDate = new Date(quizState.lastDonationDate);
      lastDate.setHours(0, 0, 0, 0);

      const diffTime = today - lastDate;
      const daysPassed = Math.floor(diffTime / (1000 * 60 * 60 * 24));

      if (daysPassed < CRITERIA.MIN_GAP_DAYS) {
        isEligible = false;
        daysRemaining = CRITERIA.MIN_GAP_DAYS - daysPassed;
        const nextDate = new Date(lastDate);
        nextDate.setDate(nextDate.getDate() + CRITERIA.MIN_GAP_DAYS);
        nextEligibleDateStr = nextDate.toLocaleDateString('en-IN', {
          day: '2-digit',
          month: 'long',
          year: 'numeric'
        });
        reasons.push(`Minimum donation interval of ${CRITERIA.MIN_GAP_DAYS} days not yet elapsed (${daysPassed} days passed; ${daysRemaining} days remaining).`);
      }
    }

    // Update progress bar
    const progressBar = document.getElementById('eligibility-progress-bar');
    if (progressBar) progressBar.style.width = '100%';

    let resultHTML = '';

    if (isEligible) {
      resultHTML = `
        <div class="eligibility-result-card result-success animate-fade">
          <div class="result-badge-icon text-success"><i class="fa-solid fa-circle-check"></i></div>
          <h3 class="result-title text-success">Preliminary Status: Eligible to Donate!</h3>
          <p class="result-subtitle">
            You meet our standard educational baseline criteria for whole blood donation.
          </p>

          <div class="result-summary-grid">
            <div class="result-metric-box">
              <span class="metric-label">Age</span>
              <span class="metric-val text-success">${quizState.age} yrs</span>
            </div>
            <div class="result-metric-box">
              <span class="metric-label">Weight</span>
              <span class="metric-val text-success">${quizState.weight} kg</span>
            </div>
            <div class="result-metric-box">
              <span class="metric-label">Health & Hb</span>
              <span class="metric-val text-success">Healthy / Fit</span>
            </div>
            <div class="result-metric-box">
              <span class="metric-label">Donation Interval</span>
              <span class="metric-val text-success">${quizState.hasDonatedBefore === 'first_time' ? 'First-Time' : 'Completed >90 Days'}</span>
            </div>
          </div>

          <div class="result-actions-wrap mt-4">
            <a href="#register" class="btn btn-primary btn-lg" onclick="PulseEligibility.prefillRegistration()">
              <i class="fa-solid fa-id-card me-2"></i> Register in Donor Directory
            </a>
            <a href="#camps" class="btn btn-outline btn-lg">
              <i class="fa-solid fa-calendar-check me-2"></i> Book a Camp Slot
            </a>
          </div>
        </div>
      `;
    } else {
      // Ineligible or waiting period
      const isOnlyWaiting = reasons.length === 1 && daysRemaining > 0;
      
      resultHTML = `
        <div class="eligibility-result-card ${isOnlyWaiting ? 'result-warning' : 'result-danger'} animate-fade">
          <div class="result-badge-icon ${isOnlyWaiting ? 'text-warning' : 'text-danger'}">
            <i class="fa-solid ${isOnlyWaiting ? 'fa-hourglass-half' : 'fa-triangle-exclamation'}"></i>
          </div>
          <h3 class="result-title ${isOnlyWaiting ? 'text-warning' : 'text-danger'}">
            ${isOnlyWaiting ? 'Donation Interval Still In Progress' : 'Preliminary Status: Not Eligible at Present'}
          </h3>
          <p class="result-subtitle">
            ${isOnlyWaiting 
              ? `You need to wait for your 90-day recovery cycle to complete before donating again safely.` 
              : `Based on your responses, you do not currently meet the standard preliminary donation criteria.`}
          </p>

          ${daysRemaining > 0 ? `
            <div class="countdown-highlight-box">
              <div class="countdown-days">${daysRemaining} Days Left</div>
              <div class="countdown-date">
                Estimated Next Eligible Date: <strong>${nextEligibleDateStr}</strong>
              </div>
            </div>
          ` : ''}

          <div class="ineligible-reasons-list">
            <h4>Summary of Factors:</h4>
            <ul>
              ${reasons.map(r => `<li><i class="fa-solid fa-circle-exclamation text-danger me-2"></i>${PulseUtils.escapeHtml(r)}</li>`).join('')}
            </ul>
          </div>

          <div class="result-actions-wrap mt-4">
            <button type="button" class="btn btn-outline" onclick="PulseEligibility.resetQuiz()">
              <i class="fa-solid fa-rotate-left me-2"></i> Retake Self-Assessment
            </button>
            <a href="#drives" class="btn btn-secondary">
              <i class="fa-solid fa-bullhorn me-2"></i> Support as Volunteer
            </a>
          </div>
        </div>
      `;
    }

    resultHTML += `
      <div class="compat-disclaimer-card mt-4">
        <i class="fa-solid fa-user-doctor"></i>
        <div>
          <strong>Important Medical Disclaimer:</strong>
          This interactive assessment is strictly an educational preliminary self-check tool. It does <em>not</em> constitute clinical clearance or medical advice. Final eligibility to donate blood is always determined on-site at the donation camp or blood centre by licensed healthcare personnel following vital checks (blood pressure, pulse, temperature, copper sulphate Hb test) and a confidential medical history screening.
        </div>
      </div>
    `;

    container.innerHTML = resultHTML;

    // Hide Next/Prev on result page, show reset
    const prevBtn = document.getElementById('quiz-btn-prev');
    const nextBtn = document.getElementById('quiz-btn-next');
    const resetBtn = document.getElementById('quiz-btn-reset');
    if (prevBtn) prevBtn.style.display = 'none';
    if (nextBtn) nextBtn.style.display = 'none';
    if (resetBtn) resetBtn.style.display = 'inline-flex';
  }

  function resetQuiz() {
    quizState.age = null;
    quizState.weight = null;
    quizState.hasHbScreening = null;
    quizState.hasDonatedBefore = null;
    quizState.lastDonationDate = null;
    renderStep(1);
  }

  function prefillRegistration() {
    // Smooth scroll to register section
    const regSection = document.getElementById('register');
    if (regSection) {
      regSection.scrollIntoView({ behavior: 'smooth' });
    }
    // Prefill age & weight in registration form if available
    const ageInput = document.getElementById('donor-reg-age');
    const weightInput = document.getElementById('donor-reg-weight');
    const lastDateInput = document.getElementById('donor-reg-last-date');

    if (ageInput && quizState.age) ageInput.value = quizState.age;
    if (weightInput && quizState.weight) weightInput.value = quizState.weight;
    if (lastDateInput && quizState.lastDonationDate) lastDateInput.value = quizState.lastDonationDate;
  }

  return {
    init,
    setQuickAge,
    setQuickWeight,
    setHb,
    setDonatedType,
    resetQuiz,
    prefillRegistration,
    CRITERIA
  };
})();

window.PulseEligibility = PulseEligibility;
