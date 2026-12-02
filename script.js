/**
 * Clock Number Information Portal — Frontend Logic (Vanilla JavaScript)
 *
 * STEP 4 OF DEPLOYMENT:
 * Replace the placeholder string below with your deployed Google Apps Script Web App URL
 * (it ends with /exec). Example:
 * const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycb.../exec';
 */
const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbzwTmC2wL_QmHgayuxnpSU0aJnw40hDDgOskJB2mhTTVRAcqO9EPx6bAeKNEXiuHcQb/exec';

const STORAGE_URL_KEY = 'g4s_pf_apps_script_url';
const PLACEHOLDER_URL = 'PASTE_YOUR_APPS_SCRIPT_WEB_APP_URL_HERE';

const state = {
  currentClock: '',
  currentRecord: null,
  alreadySubmitted: false,
  isSearching: false,
  isSaving: false,
  serviceEndDate: getLocalEndOfMonthLabel()
};

const els = {
  setupCard: document.getElementById('setup-card'),
  setupForm: document.getElementById('setup-form'),
  setupUrlInput: document.getElementById('apps-script-url-input'),
  setupFeedback: document.getElementById('setup-feedback'),
  endpointManageWrap: document.getElementById('endpoint-manage-wrap'),
  changeEndpointBtn: document.getElementById('change-endpoint-btn'),

  topResetBtn: document.getElementById('top-reset-btn'),
  searchForm: document.getElementById('search-form'),
  clockInput: document.getElementById('clock-input'),
  searchBtn: document.getElementById('search-btn'),
  searchBtnLabel: document.getElementById('search-btn-label'),

  lookupLoading: document.getElementById('lookup-loading'),
  lookupError: document.getElementById('lookup-error'),
  lookupErrorText: document.getElementById('lookup-error-text'),

  previewSection: document.getElementById('preview-section'),
  duplicateWarning: document.getElementById('duplicate-warning'),
  duplicateWarningText: document.getElementById('duplicate-warning-text'),
  valClock: document.getElementById('val-clock'),
  valName: document.getElementById('val-name'),
  valRank: document.getElementById('val-rank'),
  valEffectiveDate: document.getElementById('val-effective-date'),
  valJoiningDate: document.getElementById('val-joining-date'),
  labelServiceLength: document.getElementById('label-service-length'),
  valServiceLength: document.getElementById('val-service-length'),

  submitError: document.getElementById('submit-error'),
  submitErrorText: document.getElementById('submit-error-text'),
  confirmSaveBtn: document.getElementById('confirm-save-btn'),
  confirmSaveSpinner: document.getElementById('confirm-save-spinner'),
  confirmSaveLabel: document.getElementById('confirm-save-label'),
  cancelBtn: document.getElementById('cancel-btn'),

  successSection: document.getElementById('success-section'),
  resSubmissionId: document.getElementById('res-submission-id'),
  resTimestamp: document.getElementById('res-timestamp'),
  resSl: document.getElementById('res-sl'),
  resClock: document.getElementById('res-clock'),
  resName: document.getElementById('res-name'),
  anotherBtn: document.getElementById('another-btn')
};

function init() {
  const brandLogoImg = document.getElementById('brand-logo-img');
  const brandLogoFallback = document.getElementById('brand-logo-fallback');
  if (brandLogoImg && brandLogoFallback) {
    brandLogoImg.addEventListener('error', () => {
      brandLogoImg.classList.add('hidden');
      brandLogoFallback.classList.remove('hidden');
    });
  }

  document.body.dataset.stage = 'search';
  els.labelServiceLength.textContent = 'Service till ' + state.serviceEndDate;
  syncEndpointVisibility();

  els.setupForm.addEventListener('submit', handleSaveEndpoint);
  els.changeEndpointBtn.addEventListener('click', handleOpenEndpointEditor);
  els.searchForm.addEventListener('submit', handleLookupSubmit);
  els.confirmSaveBtn.addEventListener('click', handleConfirmSave);
  els.cancelBtn.addEventListener('click', resetToSearch);
  els.anotherBtn.addEventListener('click', resetToSearch);
  els.topResetBtn.addEventListener('click', resetToSearch);

  els.clockInput.addEventListener('input', () => {
    hideElement(els.lookupError);
  });
}

function getConfiguredUrl() {
  const hardcoded = (APPS_SCRIPT_URL || '').trim();
  if (hardcoded && hardcoded !== PLACEHOLDER_URL) {
    return hardcoded;
  }
  try {
    const saved = (localStorage.getItem(STORAGE_URL_KEY) || '').trim();
    if (saved) {
      return saved;
    }
  } catch (_) {
    // Ignore storage access errors in private browsing
  }
  return '';
}

function isHardcodedUrlPresent() {
  const hardcoded = (APPS_SCRIPT_URL || '').trim();
  return Boolean(hardcoded && hardcoded !== PLACEHOLDER_URL);
}

function syncEndpointVisibility() {
  const url = getConfiguredUrl();
  if (!url) {
    showElement(els.setupCard);
    hideElement(els.endpointManageWrap);
  } else {
    hideElement(els.setupCard);
    if (!isHardcodedUrlPresent()) {
      showElement(els.endpointManageWrap);
      els.setupUrlInput.value = url;
    } else {
      hideElement(els.endpointManageWrap);
    }
  }
}

function handleOpenEndpointEditor() {
  els.setupUrlInput.value = getConfiguredUrl();
  hideElement(els.setupFeedback);
  showElement(els.setupCard);
  els.setupUrlInput.focus();
}

async function handleSaveEndpoint(event) {
  event.preventDefault();
  const candidate = els.setupUrlInput.value.trim();

  if (!isValidAppsScriptUrl(candidate)) {
    els.setupFeedback.textContent =
      'Please enter a valid Google Apps Script Web App URL starting with https://script.google.com/ and ending with /exec.';
    showElement(els.setupFeedback);
    return;
  }

  els.setupFeedback.textContent = 'Checking connection...';
  showElement(els.setupFeedback);

  try {
    const response = await fetch(candidate + '?action=health', {
      method: 'GET',
      redirect: 'follow'
    });
    const text = await response.text();
    const data = JSON.parse(text);
    if (!data || data.ok !== true) {
      throw new Error(data && data.message ? data.message : 'Unexpected server response.');
    }

    try {
      localStorage.setItem(STORAGE_URL_KEY, candidate);
    } catch (_) {
      // Ignore storage error
    }

    if (data.serviceEndDate) {
      state.serviceEndDate = data.serviceEndDate;
      els.labelServiceLength.textContent = 'Service till ' + data.serviceEndDate;
    }

    els.setupFeedback.textContent = 'Connected successfully.';
    syncEndpointVisibility();
  } catch (err) {
    els.setupFeedback.textContent =
      'Could not connect to that Web App URL. Verify it is deployed as "Execute as: Me" and "Who has access: Anyone". (' +
      err.message +
      ')';
  }
}

async function handleLookupSubmit(event) {
  event.preventDefault();
  if (state.isSearching || state.isSaving) {
    return;
  }

  const clock = els.clockInput.value.trim();
  hideElement(els.lookupError);
  hideElement(els.submitError);

  if (!clock) {
    showLookupError('Please enter a Clock Number before searching.');
    els.clockInput.focus();
    return;
  }

  const apiUrl = getConfiguredUrl();
  if (!apiUrl) {
    showLookupError('Please connect your Google Apps Script Web App URL above first.');
    showElement(els.setupCard);
    els.setupUrlInput.focus();
    return;
  }

  setSearchingState(true);
  hideElement(els.previewSection);
  hideElement(els.successSection);

  try {
    const data = await callAppsScript(apiUrl, {
      action: 'lookup',
      clock: clock
    });

    if (!data || data.ok !== true || !data.record) {
      const msg = (data && data.message) || 'Clock Number not found.';
      showLookupError(msg);
      return;
    }

    state.currentClock = data.record.clock || clock;
    state.currentRecord = data.record;
    state.alreadySubmitted = Boolean(data.alreadySubmitted);
    if (data.serviceEndDate) {
      state.serviceEndDate = data.serviceEndDate;
    }

    renderPreview(data);
  } catch (err) {
    showLookupError(
      'Unable to look up Clock Number right now. Please check your internet connection and try again.'
    );
    console.error('Lookup error:', err);
  } finally {
    setSearchingState(false);
  }
}

function renderPreview(data) {
  const rec = data.record;

  els.valClock.textContent = rec.clock || '';
  els.valName.textContent = rec.name || '';
  els.valRank.textContent = rec.rank || '';
  els.valEffectiveDate.textContent = rec.effectiveDate || '';
  els.valJoiningDate.textContent = rec.joiningDate || '';
  els.labelServiceLength.textContent = 'Service till ' + (data.serviceEndDate || state.serviceEndDate);
  els.valServiceLength.textContent = rec.serviceLength || '';

  if (data.alreadySubmitted) {
    const slText = data.existingSl ? ' (SL ' + data.existingSl + ')' : '';
    els.duplicateWarningText.textContent =
      'Clock Number "' +
      rec.clock +
      '" has already been submitted' +
      slText +
      '. Duplicate submissions are not allowed.';
    showElement(els.duplicateWarning);
    els.confirmSaveBtn.disabled = true;
  } else {
    hideElement(els.duplicateWarning);
    els.confirmSaveBtn.disabled = false;
  }

  hideElement(els.submitError);
  document.body.dataset.stage = 'preview';
  showElement(els.previewSection);
  els.previewSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

async function handleConfirmSave() {
  if (state.isSaving || state.isSearching || state.alreadySubmitted || !state.currentClock) {
    return;
  }

  const apiUrl = getConfiguredUrl();
  if (!apiUrl) {
    showSubmitError('Google Apps Script Web App URL is missing.');
    return;
  }

  setSavingState(true);
  hideElement(els.submitError);

  try {
    const data = await callAppsScript(apiUrl, {
      action: 'submit',
      clock: state.currentClock
    });

    if (!data || data.ok !== true) {
      const message = (data && data.message) || 'Submission failed. Please try again.';
      if (data && data.code === 'DUPLICATE') {
        state.alreadySubmitted = true;
        els.duplicateWarningText.textContent = message;
        showElement(els.duplicateWarning);
        els.confirmSaveBtn.disabled = true;
      } else {
        showSubmitError(message);
      }
      return;
    }

    renderSuccess(data);
  } catch (err) {
    showSubmitError(
      'Network error while saving your submission. Please verify whether it was recorded before retrying.'
    );
    console.error('Submit error:', err);
  } finally {
    setSavingState(false);
  }
}

function renderSuccess(data) {
  const rec = data.record || state.currentRecord || {};

  els.resSubmissionId.textContent = data.submissionId || '';
  els.resTimestamp.textContent = data.submittedAtDisplay || data.submittedAtIso || '';
  els.resSl.textContent = data.sl ? String(data.sl) : '';
  els.resClock.textContent = rec.clock || state.currentClock || '';
  els.resName.textContent = rec.name || '';

  hideElement(els.previewSection);
  document.body.dataset.stage = 'success';
  showElement(els.successSection);
  els.successSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function resetToSearch() {
  state.currentClock = '';
  state.currentRecord = null;
  state.alreadySubmitted = false;

  els.clockInput.value = '';
  hideElement(els.lookupError);
  hideElement(els.submitError);
  hideElement(els.duplicateWarning);
  hideElement(els.previewSection);
  hideElement(els.successSection);
  els.confirmSaveBtn.disabled = false;
  document.body.dataset.stage = 'search';
  els.clockInput.focus();
}

/**
 * Sends a CORS-safe POST request to Google Apps Script using text/plain
 * so browsers do not trigger an OPTIONS preflight failure on GitHub Pages.
 */
async function callAppsScript(url, payload) {
  const response = await fetch(url, {
    method: 'POST',
    redirect: 'follow',
    headers: {
      'Content-Type': 'text/plain;charset=utf-8'
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    throw new Error('HTTP ' + response.status);
  }

  const rawText = await response.text();
  try {
    return JSON.parse(rawText);
  } catch (_) {
    throw new Error('Invalid JSON response from server.');
  }
}

function setSearchingState(active) {
  state.isSearching = active;
  els.searchBtn.disabled = active;
  els.clockInput.disabled = active;
  els.searchBtnLabel.textContent = active ? 'Searching...' : 'Search';
  if (active) {
    showElement(els.lookupLoading);
  } else {
    hideElement(els.lookupLoading);
  }
}

function setSavingState(active) {
  state.isSaving = active;
  els.confirmSaveBtn.disabled = active || state.alreadySubmitted;
  els.cancelBtn.disabled = active;
  els.confirmSaveLabel.textContent = active ? 'Saving...' : 'Confirm & Save';
  if (active) {
    showElement(els.confirmSaveSpinner);
  } else {
    hideElement(els.confirmSaveSpinner);
  }
}

function showLookupError(message) {
  els.lookupErrorText.textContent = message;
  showElement(els.lookupError);
}

function showSubmitError(message) {
  els.submitErrorText.textContent = message;
  showElement(els.submitError);
}

function showElement(el) {
  if (el) el.classList.remove('hidden');
}

function hideElement(el) {
  if (el) el.classList.add('hidden');
}

function isValidAppsScriptUrl(url) {
  return /^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/i.test(url);
}

function getLocalEndOfMonthLabel() {
  const now = new Date();
  const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const dd = String(lastDay.getDate()).padStart(2, '0');
  const mmm = months[lastDay.getMonth()];
  const yyyy = lastDay.getFullYear();
  return dd + '-' + mmm + '-' + yyyy;
}

document.addEventListener('DOMContentLoaded', init);
