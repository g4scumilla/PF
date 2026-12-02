/**
 * G4S Cumilla Branch — Provident Fund Inclusion Portal
 * Google Apps Script Backend (Code.gs)
 *
 * Connected Spreadsheet ID: 1FhK4ToZEr7UXfFcK4k-vszPcmw01ix3yuAzCL0s25ns
 * Source Tab: "Data" (A1:F271 primary employee directory; C297:E528 joining-date fallback)
 * Active PF Members Tab: "PFactivated" (Clock column B, rows 4+)
 * Destination Tab: "List" (Rows 4..150, SL 1..147; writes ONLY Clock Number into Column B)
 * Log Tab: "_SubmissionLogs" (auto-created hidden sheet for Submission IDs & server timestamps)
 */

const CONFIG = {
  SPREADSHEET_ID: '1FhK4ToZEr7UXfFcK4k-vszPcmw01ix3yuAzCL0s25ns',
  SOURCE_SHEET_NAME: 'Data',
  PF_ACTIVATED_SHEET_NAME: 'PFactivated',
  DEST_SHEET_NAME: 'List',
  LOG_SHEET_NAME: '_SubmissionLogs',
  DEST_START_ROW: 4,
  DEST_END_ROW: 150,
  EFFECTIVE_DATE_LABEL: '01-Jan-2027',
  MIN_SERVICE_YEARS: 1,
  TIMEZONE: 'Asia/Dhaka'
};

function doGet(e) {
  try {
    const params = (e && e.parameter) ? e.parameter : {};
    const action = String(params.action || 'health').trim().toLowerCase();

    if (action === 'health') {
      const endOfMonth = getEndOfCurrentMonth_();
      return jsonResponse_({
        ok: true,
        service: 'G4S Provident Fund Inclusion Portal API',
        status: 'ready',
        serviceEndDate: formatDisplayDate_(endOfMonth)
      });
    }

    if (action === 'lookup') {
      return jsonResponse_(handleLookup_(params.clock));
    }

    return jsonResponse_({
      ok: false,
      code: 'UNKNOWN_ACTION',
      message: 'Unsupported action.'
    });
  } catch (err) {
    return jsonResponse_({
      ok: false,
      code: 'SERVER_ERROR',
      message: 'Unexpected server error: ' + err.message
    });
  }
}

function doPost(e) {
  try {
    const payload = parseRequestBody_(e);
    const action = String(payload.action || '').trim().toLowerCase();

    if (action === 'lookup') {
      return jsonResponse_(handleLookup_(payload.clock));
    }

    if (action === 'submit') {
      return jsonResponse_(handleSubmit_(payload.clock));
    }

    return jsonResponse_({
      ok: false,
      code: 'UNKNOWN_ACTION',
      message: 'Unsupported action requested.'
    });
  } catch (err) {
    return jsonResponse_({
      ok: false,
      code: 'SERVER_ERROR',
      message: 'Unexpected server error: ' + err.message
    });
  }
}

function handleLookup_(rawClock) {
  const clock = normalizeClockInput_(rawClock);
  if (!clock) {
    return {
      ok: false,
      code: 'INVALID_INPUT',
      message: 'Please enter a valid Clock Number.'
    };
  }

  const ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
  const employee = findEmployeeByClock_(ss, clock);

  if (!employee) {
    return {
      ok: false,
      code: 'NOT_FOUND',
      message: 'No employee found for Clock Number "' + clock + '". Please check the number and try again.'
    };
  }

  const status = evaluateEligibility_(ss, employee);
  const endOfMonth = getEndOfCurrentMonth_();

  return {
    ok: true,
    clock: employee.clock,
    isPfMember: status.isPfMember,
    alreadySubmitted: status.alreadySubmitted,
    existingSl: status.existingSl,
    existingRow: status.existingRow,
    canSubmit: status.canSubmit,
    eligibilityStatus: status.code,
    eligibilityMessage: status.message,
    serviceEndDate: formatDisplayDate_(endOfMonth),
    record: {
      clock: employee.clock,
      name: employee.name,
      rank: employee.rank,
      effectiveDate: employee.effectiveDate,
      joiningDate: employee.joiningDate,
      serviceLength: employee.serviceLength
    }
  };
}

function handleSubmit_(rawClock) {
  const clock = normalizeClockInput_(rawClock);
  if (!clock) {
    return {
      ok: false,
      code: 'INVALID_INPUT',
      message: 'Please enter a valid Clock Number.'
    };
  }

  const lock = LockService.getScriptLock();
  lock.waitLock(15000);

  try {
    const ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
    const employee = findEmployeeByClock_(ss, clock);

    if (!employee) {
      return {
        ok: false,
        code: 'NOT_FOUND',
        message: 'Clock Number "' + clock + '" was not found in the master Data sheet.'
      };
    }

    const status = evaluateEligibility_(ss, employee);
    if (!status.canSubmit) {
      return {
        ok: false,
        code: status.code,
        message: status.message,
        existingSl: status.existingSl,
        existingRow: status.existingRow
      };
    }

    const destSheet = ss.getSheetByName(CONFIG.DEST_SHEET_NAME);
    if (!destSheet) {
      return {
        ok: false,
        code: 'CONFIG_ERROR',
        message: 'Destination sheet "' + CONFIG.DEST_SHEET_NAME + '" was not found.'
      };
    }

    const targetSlot = findFirstEmptySlotInList_(destSheet);
    if (!targetSlot) {
      return {
        ok: false,
        code: 'LIST_FULL',
        message: 'All available submission slots (SL 1 to 147) in the List sheet are full.'
      };
    }

    // Write ONLY into Column B (Clock) so existing formulas in Columns C:G remain untouched.
    const targetCell = destSheet.getRange(targetSlot.row, 2);
    const hasLeadingZero = /^0\d+/.test(clock);
    if (hasLeadingZero || employee.isTextClock || !/^\d+$/.test(clock)) {
      targetCell.setNumberFormat('@');
      targetCell.setValue(clock);
    } else {
      targetCell.setValue(Number(clock));
    }

    SpreadsheetApp.flush();

    const now = new Date();
    const submissionId = generateSubmissionId_(now);
    const submittedAtIso = now.toISOString();
    const submittedAtDisplay = Utilities.formatDate(now, CONFIG.TIMEZONE, 'dd-MMM-yyyy, hh:mm:ss a');

    appendSubmissionLog_(ss, {
      submissionId: submissionId,
      clock: employee.clock,
      name: employee.name,
      sl: targetSlot.sl,
      rowNumber: targetSlot.row,
      submittedAtIso: submittedAtIso,
      submittedAtDisplay: submittedAtDisplay
    });

    const endOfMonth = getEndOfCurrentMonth_();

    return {
      ok: true,
      submissionId: submissionId,
      submittedAtIso: submittedAtIso,
      submittedAtDisplay: submittedAtDisplay,
      sl: targetSlot.sl,
      rowNumber: targetSlot.row,
      serviceEndDate: formatDisplayDate_(endOfMonth),
      record: {
        clock: employee.clock,
        name: employee.name,
        rank: employee.rank,
        effectiveDate: employee.effectiveDate,
        joiningDate: employee.joiningDate,
        serviceLength: employee.serviceLength
      }
    };
  } finally {
    lock.releaseLock();
  }
}

/**
 * Evaluates all PF eligibility rules on the server:
 * 1. Already active in PFactivated tab
 * 2. Already submitted in List tab
 * 3. Missing Joining Date
 * 4. Service length less than 1 year
 */
function evaluateEligibility_(ss, employee) {
  const pfMemberMatch = findInPfActivated_(ss, employee.clock);
  if (pfMemberMatch) {
    return {
      canSubmit: false,
      isPfMember: true,
      alreadySubmitted: false,
      existingSl: null,
      existingRow: null,
      code: 'ALREADY_PF_MEMBER',
      message: 'This employee (Clock Number "' + employee.clock + '") is already a Provident Fund member.'
    };
  }

  const existingSlot = findExistingSubmissionInList_(ss, employee.clock);
  if (existingSlot) {
    return {
      canSubmit: false,
      isPfMember: false,
      alreadySubmitted: true,
      existingSl: existingSlot.sl,
      existingRow: existingSlot.row,
      code: 'DUPLICATE',
      message: 'Clock Number "' + employee.clock + '" has already been submitted (SL ' + existingSlot.sl + ').'
    };
  }

  if (!employee.hasJoiningDate) {
    return {
      canSubmit: false,
      isPfMember: false,
      alreadySubmitted: false,
      existingSl: null,
      existingRow: null,
      code: 'MISSING_JOINING_DATE',
      message: 'Available information shown only. Joining date was not found, so submission is disabled.'
    };
  }

  if (employee.serviceYears < CONFIG.MIN_SERVICE_YEARS) {
    return {
      canSubmit: false,
      isPfMember: false,
      alreadySubmitted: false,
      existingSl: null,
      existingRow: null,
      code: 'NOT_ELIGIBLE_SERVICE_LENGTH',
      message:
        'Your service length is ' +
        employee.serviceLength +
        ' (less than 1 year). You are not yet eligible for Provident Fund inclusion.'
    };
  }

  return {
    canSubmit: true,
    isPfMember: false,
    alreadySubmitted: false,
    existingSl: null,
    existingRow: null,
    code: 'ELIGIBLE',
    message: ''
  };
}

/**
 * Checks the "PFactivated" tab for an active PF member Clock Number.
 * Finds the "Clock" header column automatically (Column B in current sheet)
 * and scans all rows below it.
 */
function findInPfActivated_(ss, clock) {
  const pfSheet = ss.getSheetByName(CONFIG.PF_ACTIVATED_SHEET_NAME);
  if (!pfSheet) {
    return null;
  }

  const lastRow = pfSheet.getLastRow();
  if (lastRow < 1) {
    return null;
  }

  const lastCol = Math.min(Math.max(pfSheet.getLastColumn(), 2), 10);
  const scanRows = Math.min(lastRow, 10);
  const headerSample = pfSheet.getRange(1, 1, scanRows, lastCol).getDisplayValues();

  let clockCol = 2; // Default Column B based on inspected PFactivated sheet
  let startRow = 4; // Default Row 4 based on inspected PFactivated sheet

  for (let r = 0; r < headerSample.length; r++) {
    for (let c = 0; c < headerSample[r].length; c++) {
      const cellText = String(headerSample[r][c] || '').trim().toLowerCase();
      if (cellText === 'clock' || cellText === 'clock number' || cellText === 'employee numbers') {
        clockCol = c + 1;
        startRow = r + 2;
        break;
      }
    }
    if (startRow === r + 2) {
      break;
    }
  }

  if (lastRow < startRow) {
    return null;
  }

  const clockValues = pfSheet.getRange(startRow, clockCol, lastRow - startRow + 1, 1).getDisplayValues();
  for (let i = 0; i < clockValues.length; i++) {
    const val = String(clockValues[i][0] || '').trim();
    if (val !== '' && val === clock) {
      return {
        row: startRow + i,
        clock: val
      };
    }
  }

  return null;
}

/**
 * Searches the Data sheet primary table (rows 2..272) for an exact Clock match.
 * Never reads or exposes sensitive email/password columns in rows 296+.
 */
function findEmployeeByClock_(ss, clock) {
  const dataSheet = ss.getSheetByName(CONFIG.SOURCE_SHEET_NAME);
  if (!dataSheet) {
    throw new Error('Source sheet "' + CONFIG.SOURCE_SHEET_NAME + '" was not found.');
  }

  const lastRow = Math.min(dataSheet.getLastRow(), 280);
  if (lastRow < 2) {
    return null;
  }

  const rowCount = lastRow - 1;
  const range = dataSheet.getRange(2, 2, rowCount, 4); // B2:E{lastRow}
  const displayValues = range.getDisplayValues();
  const rawValues = range.getValues();

  let matchedRowIndex = -1;
  for (let i = 0; i < displayValues.length; i++) {
    const cellDisplayClock = String(displayValues[i][0] || '').trim();
    const cellNameOrMarker = String(displayValues[i][2] || '').trim();
    if (!cellDisplayClock) {
      if (cellNameOrMarker === 'Grand Total') {
        break;
      }
      continue;
    }
    if (cellDisplayClock === clock) {
      matchedRowIndex = i;
      break;
    }
  }

  if (matchedRowIndex === -1) {
    return null;
  }

  const rawClockVal = rawValues[matchedRowIndex][0];
  const displayClock = String(displayValues[matchedRowIndex][0] || '').trim();
  const name = cleanFieldValue_(displayValues[matchedRowIndex][1]);
  const rank = cleanFieldValue_(displayValues[matchedRowIndex][2]);
  const effectiveDate = (name !== '' && rank !== '') ? CONFIG.EFFECTIVE_DATE_LABEL : '';

  let joiningDateObj = parseSheetDate_(rawValues[matchedRowIndex][3], displayValues[matchedRowIndex][3]);
  if (!joiningDateObj) {
    joiningDateObj = findFallbackJoiningDate_(dataSheet, clock);
  }

  const joiningDate = joiningDateObj ? formatDisplayDate_(joiningDateObj) : '';
  const endOfMonth = getEndOfCurrentMonth_();
  const serviceDiff = joiningDateObj ? calculateDatedifParts_(joiningDateObj, endOfMonth) : null;

  return {
    clock: displayClock,
    isTextClock: typeof rawClockVal === 'string',
    name: name,
    rank: rank,
    effectiveDate: effectiveDate,
    joiningDate: joiningDate,
    hasJoiningDate: Boolean(joiningDateObj),
    serviceYears: serviceDiff ? serviceDiff.years : -1,
    serviceLength: serviceDiff ? serviceDiff.formatted : ''
  };
}

function findFallbackJoiningDate_(dataSheet, clock) {
  const maxRow = dataSheet.getLastRow();
  if (maxRow < 297) {
    return null;
  }
  const endRow = Math.min(maxRow, 550);
  const range = dataSheet.getRange(297, 3, endRow - 296, 3); // C297:E{endRow}
  const displayValues = range.getDisplayValues();
  const rawValues = range.getValues();

  for (let i = 0; i < displayValues.length; i++) {
    const candidateClock = String(displayValues[i][0] || '').trim();
    if (candidateClock === clock) {
      return parseSheetDate_(rawValues[i][2], displayValues[i][2]);
    }
  }
  return null;
}

function findExistingSubmissionInList_(ss, clock) {
  const destSheet = ss.getSheetByName(CONFIG.DEST_SHEET_NAME);
  if (!destSheet) {
    return null;
  }
  const numRows = CONFIG.DEST_END_ROW - CONFIG.DEST_START_ROW + 1;
  const slAndClock = destSheet.getRange(CONFIG.DEST_START_ROW, 1, numRows, 2).getDisplayValues();

  for (let i = 0; i < slAndClock.length; i++) {
    const sl = String(slAndClock[i][0] || '').trim();
    const existingClock = String(slAndClock[i][1] || '').trim();
    if (existingClock !== '' && existingClock === clock) {
      return {
        row: CONFIG.DEST_START_ROW + i,
        sl: sl || String(i + 1)
      };
    }
  }
  return null;
}

function findFirstEmptySlotInList_(destSheet) {
  const numRows = CONFIG.DEST_END_ROW - CONFIG.DEST_START_ROW + 1;
  const slAndClock = destSheet.getRange(CONFIG.DEST_START_ROW, 1, numRows, 2).getDisplayValues();

  for (let i = 0; i < slAndClock.length; i++) {
    const sl = String(slAndClock[i][0] || '').trim();
    const existingClock = String(slAndClock[i][1] || '').trim();
    if (existingClock === '') {
      return {
        row: CONFIG.DEST_START_ROW + i,
        sl: sl || String(i + 1)
      };
    }
  }
  return null;
}

function appendSubmissionLog_(ss, entry) {
  let logSheet = ss.getSheetByName(CONFIG.LOG_SHEET_NAME);
  if (!logSheet) {
    logSheet = ss.insertSheet(CONFIG.LOG_SHEET_NAME);
    logSheet.appendRow([
      'Submission ID',
      'Clock Number',
      'Employee Name',
      'SL',
      'List Row',
      'Server Timestamp (ISO)',
      'Server Timestamp (Local)'
    ]);
    logSheet.getRange(1, 1, 1, 7).setFontWeight('bold');
    logSheet.hideSheet();
  }

  const nextRow = logSheet.getLastRow() + 1;
  logSheet.getRange(nextRow, 1).setValue(entry.submissionId);
  logSheet.getRange(nextRow, 2).setNumberFormat('@').setValue(String(entry.clock));
  logSheet.getRange(nextRow, 3).setValue(entry.name);
  logSheet.getRange(nextRow, 4).setValue(entry.sl);
  logSheet.getRange(nextRow, 5).setValue(entry.rowNumber);
  logSheet.getRange(nextRow, 6).setValue(entry.submittedAtIso);
  logSheet.getRange(nextRow, 7).setValue(entry.submittedAtDisplay);
}

function normalizeClockInput_(rawClock) {
  if (rawClock === null || rawClock === undefined) {
    return '';
  }
  return String(rawClock).trim();
}

function cleanFieldValue_(val) {
  const s = String(val === null || val === undefined ? '' : val).trim();
  if (!s || s === '#N/A' || s === '#VALUE!' || s === '#REF!' || s === '#NAME?' || s === '#ERROR!') {
    return '';
  }
  return s;
}

function parseSheetDate_(rawVal, displayVal) {
  if (rawVal instanceof Date && !isNaN(rawVal.getTime())) {
    return new Date(rawVal.getFullYear(), rawVal.getMonth(), rawVal.getDate());
  }
  const disp = cleanFieldValue_(displayVal);
  if (!disp) {
    return null;
  }
  const parsed = new Date(disp);
  if (!isNaN(parsed.getTime())) {
    return new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate());
  }
  return null;
}

function getEndOfCurrentMonth_() {
  const todayStr = Utilities.formatDate(new Date(), CONFIG.TIMEZONE, 'yyyy-MM-dd');
  const parts = todayStr.split('-');
  const year = parseInt(parts[0], 10);
  const month = parseInt(parts[1], 10);
  return new Date(year, month, 0);
}

function formatDisplayDate_(dateObj) {
  return Utilities.formatDate(dateObj, Session.getScriptTimeZone(), 'dd-MMM-yyyy');
}

function calculateDatedifParts_(startDate, endDate) {
  const s = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate());
  const e = new Date(endDate.getFullYear(), endDate.getMonth(), endDate.getDate());
  if (e < s) {
    return null;
  }

  let years = e.getFullYear() - s.getFullYear();
  let months = e.getMonth() - s.getMonth();
  let days = e.getDate() - s.getDate();

  if (days < 0) {
    months -= 1;
    const prevMonthLastDay = new Date(e.getFullYear(), e.getMonth(), 0).getDate();
    days += prevMonthLastDay;
  }

  if (months < 0) {
    years -= 1;
    months += 12;
  }

  return {
    years: years,
    months: months,
    days: days,
    formatted: years + ' Y, ' + months + ' M & ' + days + ' D'
  };
}

function generateSubmissionId_(dateObj) {
  const datePart = Utilities.formatDate(dateObj, CONFIG.TIMEZONE, 'yyyyMMdd-HHmmss');
  const randomPart = Utilities.getUuid().replace(/-/g, '').slice(0, 6).toUpperCase();
  return 'PF-' + datePart + '-' + randomPart;
}

function parseRequestBody_(e) {
  if (!e || !e.postData || !e.postData.contents) {
    return {};
  }
  try {
    return JSON.parse(e.postData.contents);
  } catch (err) {
    return {};
  }
}

function jsonResponse_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
