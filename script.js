/**
 * Provident Fund Inclusion Portal — Frontend Logic (Vanilla JavaScript)
 *
 * STEP 4 OF DEPLOYMENT:
 * Replace the placeholder string below with your deployed Google Apps Script Web App URL
 * (it ends with /exec). Example:
 * const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycb.../exec';
 */
const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbzwTmC2wL_QmHgayuxnpSU0aJnw40hDDgOskJB2mhTTVRAcqO9EPx6bAeKNEXiuHcQb/exec';

const STORAGE_URL_KEY = 'g4s_pf_apps_script_url';
const PLACEHOLDER_URL = 'PASTE_YOUR_APPS_SCRIPT_WEB_APP_URL_HERE';

const SPREADSHEET_ID = '1FhK4ToZEr7UXfFcK4k-vszPcmw01ix3yuAzCL0s25ns';

const state = {
  currentClock: '',
  currentRecord: null,
  canSubmit: false,
  alreadySubmitted: false,
  isSearching: false,
  isSaving: false,
  serviceEndDate: getLocalEndOfMonthLabel(),
  directory: [],
  directoryLoaded: false,
  pfActivatedSet: new Set(),
  pfActivatedLoaded: false,
  sheetSyncPromise: null,
  activeSuggestionIndex: -1,
  currentSuggestions: []
};

const els = {
  setupCard: document.getElementById('setup-card'),
  setupForm: document.getElementById('setup-form'),
  setupUrlInput: document.getElementById('apps-script-url-input'),
  setupFeedback: document.getElementById('setup-feedback'),
  endpointManageWrap: document.getElementById('endpoint-manage-wrap'),
  changeEndpointBtn: document.getElementById('change-endpoint-btn'),

  toolsMenuWrap: document.getElementById('tools-menu-wrap'),
  toolsMenuBtn: document.getElementById('tools-menu-btn'),
  toolsDropdown: document.getElementById('tools-dropdown'),
  toolsDownloadToggle: document.getElementById('tools-download-toggle'),
  toolsDownloadList: document.getElementById('tools-download-list'),
  pfFormDownloadLink: document.getElementById('pf-form-download-link'),
  lookupSection: document.getElementById('lookup-section'),
  searchForm: document.getElementById('search-form'),
  clockAutocompleteWrap: document.getElementById('clock-autocomplete-wrap'),
  clockInput: document.getElementById('clock-input'),
  clockSuggestions: document.getElementById('clock-suggestions'),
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
    let triedPublicPath = false;
    brandLogoImg.addEventListener('error', () => {
      if (!triedPublicPath) {
        triedPublicPath = true;
        brandLogoImg.src = './public/assets/aistudio/images__1__44af763e.png';
        return;
      }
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

  initToolsMenu();
  initClockAutocomplete();
  state.sheetSyncPromise = loadSheetReferenceData();
}

function initClockAutocomplete() {
  if (!els.clockInput || !els.clockSuggestions || !els.clockAutocompleteWrap) {
    return;
  }

  els.clockInput.addEventListener('input', () => {
    hideElement(els.lookupError);
    updateClockSuggestions();
  });

  els.clockInput.addEventListener('focus', () => {
    scrollLookupForKeyboard();
    if (els.clockInput.value.trim()) {
      updateClockSuggestions();
    }
  });

  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', () => {
      if (!els.clockSuggestions.classList.contains('hidden')) {
        positionClockSuggestions();
      }
    });
    window.visualViewport.addEventListener('scroll', () => {
      if (!els.clockSuggestions.classList.contains('hidden')) {
        positionClockSuggestions();
      }
    });
  }

  window.addEventListener('resize', () => {
    if (!els.clockSuggestions.classList.contains('hidden')) {
      positionClockSuggestions();
    }
  });

  els.clockInput.addEventListener('keydown', (event) => {
    if (els.clockSuggestions.classList.contains('hidden') || state.currentSuggestions.length === 0) {
      return;
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      const next = (state.activeSuggestionIndex + 1) % state.currentSuggestions.length;
      setActiveSuggestion(next);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      const prev =
        state.activeSuggestionIndex <= 0
          ? state.currentSuggestions.length - 1
          : state.activeSuggestionIndex - 1;
      setActiveSuggestion(prev);
    } else if (event.key === 'Enter' && state.activeSuggestionIndex >= 0) {
      event.preventDefault();
      const chosen = state.currentSuggestions[state.activeSuggestionIndex];
      if (chosen) {
        selectSuggestion(chosen.clock);
      }
    } else if (event.key === 'Escape') {
      hideClockSuggestions();
    }
  });

  document.addEventListener('click', (event) => {
    if (!els.clockAutocompleteWrap.contains(event.target)) {
      hideClockSuggestions();
    }
  });
}

function scrollLookupForKeyboard() {
  if (window.innerWidth >= 900 || !els.lookupSection) {
    return;
  }
  setTimeout(() => {
    if (document.activeElement === els.clockInput) {
      els.lookupSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setTimeout(() => {
        if (!els.clockSuggestions.classList.contains('hidden')) {
          positionClockSuggestions();
        }
      }, 220);
    }
  }, 140);
}

function positionClockSuggestions() {
  if (!els.clockAutocompleteWrap || !els.clockSuggestions) {
    return;
  }

  const vv = window.visualViewport;
  const visibleTop = vv ? vv.offsetTop : 0;
  const visibleHeight = vv ? vv.height : window.innerHeight;
  const visibleBottom = visibleTop + visibleHeight;

  const rect = els.clockAutocompleteWrap.getBoundingClientRect();
  const topbar = document.querySelector('.topbar');
  const topbarBottom = topbar ? topbar.getBoundingClientRect().bottom : 50;

  const spaceBelow = visibleBottom - rect.bottom - 10;
  const spaceAbove = rect.top - Math.max(visibleTop, topbarBottom) - 10;

  const shouldFlipAbove = spaceBelow < 150 && spaceAbove > spaceBelow;
  els.clockSuggestions.classList.toggle('is-above', shouldFlipAbove);

  const available = shouldFlipAbove ? spaceAbove : spaceBelow;
  const clampedMaxHeight = Math.max(112, Math.min(230, Math.floor(available)));
  els.clockSuggestions.style.maxHeight = clampedMaxHeight + 'px';
}

async function loadSheetReferenceData() {
  const dataUrl =
    'https://docs.google.com/spreadsheets/d/' +
    SPREADSHEET_ID +
    '/gviz/tq?tqx=out:json&headers=0&sheet=' +
    encodeURIComponent('Data') +
    '&range=B2:D271';

  const pfUrl =
    'https://docs.google.com/spreadsheets/d/' +
    SPREADSHEET_ID +
    '/gviz/tq?tqx=out:json&headers=0&sheet=' +
    encodeURIComponent('PFactivated') +
    '&range=B4:B1000';

  const [dirResult, pfResult] = await Promise.allSettled([
    fetchGvizRows(dataUrl),
    fetchGvizRows(pfUrl)
  ]);

  if (dirResult.status === 'fulfilled') {
    const entries = [];
    for (const row of dirResult.value) {
      const cells = row && row.c ? row.c : [];
      const clock = cleanGvizCell(cells[0]);
      const name = cleanGvizCell(cells[1]);
      const rank = cleanGvizCell(cells[2]);
      if (!clock) {
        if (rank === 'Grand Total') break;
        continue;
      }
      entries.push({
        clock: clock,
        name: name,
        rank: rank,
        clockLower: clock.toLowerCase(),
        nameLower: name.toLowerCase()
      });
    }
    state.directory = entries;
    state.directoryLoaded = true;
    if (document.activeElement === els.clockInput && els.clockInput.value.trim()) {
      updateClockSuggestions();
    }
  }

  if (pfResult.status === 'fulfilled') {
    const set = new Set();
    for (const row of pfResult.value) {
      const cells = row && row.c ? row.c : [];
      const clock = cleanGvizCell(cells[0]);
      if (clock) {
        set.add(clock);
      }
    }
    state.pfActivatedSet = set;
    state.pfActivatedLoaded = true;
  }
}

async function fetchGvizRows(url) {
  const response = await fetch(url, {
    method: 'GET',
    mode: 'cors',
    referrerPolicy: 'no-referrer'
  });
  if (!response.ok) {
    throw new Error('HTTP ' + response.status);
  }
  const text = await response.text();
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start === -1 || end === -1) {
    throw new Error('Invalid gviz payload');
  }
  const json = JSON.parse(text.slice(start, end + 1));
  if (!json || !json.table || !Array.isArray(json.table.rows)) {
    return [];
  }
  return json.table.rows;
}

function cleanGvizCell(cell) {
  if (!cell) return '';
  const raw = cell.f !== undefined && cell.f !== null ? cell.f : cell.v;
  const val = String(raw === null || raw === undefined ? '' : raw).trim();
  if (!val || val === '#N/A' || val === '#VALUE!' || val === '#REF!' || val === '#NAME?' || val === '#ERROR!') {
    return '';
  }
  return val;
}

function updateClockSuggestions() {
  const query = els.clockInput.value.trim().toLowerCase();
  if (!query || !state.directoryLoaded || state.directory.length === 0) {
    hideClockSuggestions();
    return;
  }

  const prefixMatches = [];
  const containsMatches = [];
  const nameMatches = [];

  for (const item of state.directory) {
    if (item.clockLower.startsWith(query)) {
      prefixMatches.push(item);
    } else if (item.clockLower.includes(query)) {
      containsMatches.push(item);
    } else if (item.nameLower.includes(query)) {
      nameMatches.push(item);
    }
  }

  const matches = prefixMatches.concat(containsMatches, nameMatches).slice(0, 8);
  if (matches.length === 0) {
    hideClockSuggestions();
    return;
  }

  state.currentSuggestions = matches;
  state.activeSuggestionIndex = -1;
  els.clockSuggestions.replaceChildren();

  matches.forEach((item, index) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'suggestion-item';
    btn.id = 'clock-suggestion-' + index;
    btn.setAttribute('role', 'option');
    btn.setAttribute('aria-selected', 'false');

    const main = document.createElement('span');
    main.className = 'suggestion-main';

    const clockBadge = document.createElement('span');
    clockBadge.className = 'suggestion-clock';
    clockBadge.textContent = item.clock;

    const textWrap = document.createElement('span');
    textWrap.className = 'suggestion-text';

    const nameSpan = document.createElement('span');
    nameSpan.className = 'suggestion-name';
    nameSpan.textContent = item.name || item.clock;

    const rankSpan = document.createElement('span');
    rankSpan.className = 'suggestion-rank';
    rankSpan.textContent = item.rank || '';

    textWrap.appendChild(nameSpan);
    if (item.rank) {
      textWrap.appendChild(rankSpan);
    }

    main.appendChild(clockBadge);
    main.appendChild(textWrap);
    btn.appendChild(main);

    if (state.pfActivatedSet.has(item.clock)) {
      const pfTag = document.createElement('span');
      pfTag.className = 'suggestion-pf-tag';
      pfTag.textContent = 'PF Member';
      btn.appendChild(pfTag);
    }

    btn.addEventListener('click', () => {
      selectSuggestion(item.clock);
    });

    els.clockSuggestions.appendChild(btn);
  });

  showElement(els.clockSuggestions);
  els.clockInput.setAttribute('aria-expanded', 'true');
  positionClockSuggestions();
}

function setActiveSuggestion(index) {
  const buttons = els.clockSuggestions.querySelectorAll('.suggestion-item');
  buttons.forEach((btn, idx) => {
    const active = idx === index;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-selected', String(active));
    if (active) {
      els.clockInput.setAttribute('aria-activedescendant', btn.id);
      btn.scrollIntoView({ block: 'nearest' });
    }
  });
  state.activeSuggestionIndex = index;
}

function hideClockSuggestions() {
  state.currentSuggestions = [];
  state.activeSuggestionIndex = -1;
  if (els.clockSuggestions) {
    hideElement(els.clockSuggestions);
    els.clockSuggestions.replaceChildren();
  }
  if (els.clockInput) {
    els.clockInput.setAttribute('aria-expanded', 'false');
    els.clockInput.removeAttribute('aria-activedescendant');
  }
}

function selectSuggestion(clock) {
  els.clockInput.value = clock;
  hideClockSuggestions();
  performLookup(clock);
}

function initToolsMenu() {
  if (!els.toolsMenuBtn || !els.toolsDropdown || !els.toolsMenuWrap) {
    return;
  }

  els.toolsMenuBtn.addEventListener('click', (event) => {
    event.stopPropagation();
    const isOpen = !els.toolsDropdown.classList.contains('hidden');
    setToolsMenuOpen(!isOpen);
  });

  if (els.toolsDownloadToggle && els.toolsDownloadList) {
    els.toolsDownloadToggle.addEventListener('click', (event) => {
      event.stopPropagation();
      const isExpanded = els.toolsDownloadToggle.getAttribute('aria-expanded') === 'true';
      els.toolsDownloadToggle.setAttribute('aria-expanded', String(!isExpanded));
      if (isExpanded) {
        hideElement(els.toolsDownloadList);
      } else {
        showElement(els.toolsDownloadList);
      }
    });
  }

  if (els.pfFormDownloadLink) {
    els.pfFormDownloadLink.addEventListener('click', () => {
      setToolsMenuOpen(false);
    });
  }

  document.addEventListener('click', (event) => {
    if (!els.toolsMenuWrap.contains(event.target)) {
      setToolsMenuOpen(false);
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      setToolsMenuOpen(false);
    }
  });
}

function setToolsMenuOpen(open) {
  if (!els.toolsMenuBtn || !els.toolsDropdown) {
    return;
  }
  els.toolsMenuBtn.setAttribute('aria-expanded', String(open));
  if (open) {
    showElement(els.toolsDropdown);
  } else {
    hideElement(els.toolsDropdown);
  }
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
  hideClockSuggestions();
  const clock = els.clockInput.value.trim();
  await performLookup(clock);
}

async function performLookup(clock) {
  if (state.isSearching || state.isSaving) {
    return;
  }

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
    if (state.sheetSyncPromise) {
      await Promise.race([
        state.sheetSyncPromise,
        new Promise((resolve) => setTimeout(resolve, 1500))
      ]);
    }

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

  const eligibility = resolveClientEligibility(data, rec);
  state.canSubmit = eligibility.canSubmit;

  els.duplicateWarning.classList.remove('status-warning', 'status-info', 'status-error');
  if (!eligibility.canSubmit) {
    els.duplicateWarning.classList.add(eligibility.bannerClass);
    els.duplicateWarningText.textContent = eligibility.message;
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

function resolveClientEligibility(data, rec) {
  const isClientPfMember =
    state.pfActivatedLoaded && state.pfActivatedSet.has(String(rec.clock || '').trim());

  if (data.eligibilityStatus === 'ALREADY_PF_MEMBER' || data.isPfMember || isClientPfMember) {
    return {
      canSubmit: false,
      bannerClass: 'status-info',
      message:
        data.eligibilityMessage ||
        'This employee (Clock Number "' + rec.clock + '") is already a Provident Fund member.'
    };
  }

  if (data.eligibilityStatus === 'DUPLICATE' || data.alreadySubmitted) {
    const slText = data.existingSl ? ' (SL ' + data.existingSl + ')' : '';
    return {
      canSubmit: false,
      bannerClass: 'status-warning',
      message:
        data.eligibilityMessage ||
        'Clock Number "' +
          rec.clock +
          '" has already been submitted' +
          slText +
          '. Duplicate submissions are not allowed.'
    };
  }

  if (data.eligibilityStatus === 'MISSING_JOINING_DATE' || !String(rec.joiningDate || '').trim()) {
    return {
      canSubmit: false,
      bannerClass: 'status-warning',
      message:
        data.eligibilityMessage ||
        'Available information shown only. Joining date was not found, so submission is disabled.'
    };
  }

  const serviceYearsMatch = String(rec.serviceLength || '').trim().match(/^(\d+)\s*Y/i);
  const serviceYears = serviceYearsMatch ? parseInt(serviceYearsMatch[1], 10) : null;
  if (
    data.eligibilityStatus === 'NOT_ELIGIBLE_SERVICE_LENGTH' ||
    (serviceYears !== null && serviceYears < 1)
  ) {
    return {
      canSubmit: false,
      bannerClass: 'status-error',
      message:
        data.eligibilityMessage ||
        'Your service length is ' +
          rec.serviceLength +
          ' (less than 1 year). You are not yet eligible for Provident Fund inclusion.'
    };
  }

  if (data.canSubmit === false) {
    return {
      canSubmit: false,
      bannerClass: 'status-warning',
      message: data.eligibilityMessage || 'Submission is currently disabled for this record.'
    };
  }

  return {
    canSubmit: true,
    bannerClass: 'status-info',
    message: ''
  };
}

async function handleConfirmSave() {
  if (state.isSaving || state.isSearching || !state.canSubmit || !state.currentClock) {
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
      const blockingCodes = [
        'DUPLICATE',
        'ALREADY_PF_MEMBER',
        'MISSING_JOINING_DATE',
        'NOT_ELIGIBLE_SERVICE_LENGTH'
      ];
      if (data && blockingCodes.includes(data.code)) {
        state.canSubmit = false;
        els.duplicateWarning.classList.remove('status-warning', 'status-info', 'status-error');
        els.duplicateWarning.classList.add(
          data.code === 'ALREADY_PF_MEMBER'
            ? 'status-info'
            : data.code === 'NOT_ELIGIBLE_SERVICE_LENGTH'
              ? 'status-error'
              : 'status-warning'
        );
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
  state.canSubmit = false;
  state.alreadySubmitted = false;

  els.clockInput.value = '';
  hideClockSuggestions();
  hideElement(els.lookupError);
  hideElement(els.submitError);
  hideElement(els.duplicateWarning);
  els.duplicateWarning.classList.remove('status-info', 'status-error');
  els.duplicateWarning.classList.add('status-warning');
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
  els.confirmSaveBtn.disabled = active || !state.canSubmit;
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
