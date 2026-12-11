/**
 * Complete Bilingual Dictionary (English & বাংলা) for G4S Cumilla PF Portal
 */

export const STORAGE_LANG_KEY = 'g4s_pf_portal_lang';

const EN = {
  'doc.title': 'Provident Fund Inclusion Portal — G4S Cumilla Branch',
  'brand.title': 'G4S Cumilla Branch',
  'brand.sub': '44/A, Judge Court Road, Cumilla -3500',

  'nav.home': 'Home',
  'nav.back': 'Back',
  'nav.info': 'Info',
  'nav.tools': 'Tools',
  'nav.langLabel': 'Language',
  'nav.themeAria': 'Toggle dark mode',
  'nav.themeTitle': 'Switch Light / Dark Mode',
  'nav.toolsAria': 'Open Tools page',
  'nav.backAria': 'Go back',

  'notice.badge': 'Notice',
  'notice.text':
    'Download the PF Inclusion form from the Tools menu. \u00a0\u2022\u00a0 G4S ID Card Application module has been added.',

  'update.flag': 'Update',
  'update.title': 'App Update Available',
  'update.titleVer': 'App Update Available ({ver})',
  'update.sub': 'A newer version of the Android app is ready.',
  'update.subVer': 'New version ready (Current: {cur}). Tap Update Now.',
  'update.btn': 'Update Now',
  'update.dismissAria': 'Dismiss update notice',

  'tools.title': 'Tools',
  'tools.desc': 'Choose an option below to get started.',
  'tools.kicker': 'Branch Operations',

  'tools.idcard.title': 'ID Card Application Form',
  'tools.idcard.flag': 'New',
  'tools.idcard.sub': 'Fill ID card forms by Clock No & NID scan.',
  'tools.idcard.btn': 'Open Form',

  'tools.form.title': 'Download Official Form',
  'tools.form.flag': 'Form',
  'tools.form.sub': 'Printable Provident Fund inclusion form.',
  'tools.form.btn': 'View Form',

  'tools.app.title': 'Download App',
  'tools.app.flag': 'Mobile App',
  'tools.app.sub': 'Install G4S Cumilla app on your Android phone.',
  'tools.app.btn': 'Download App',
  'tools.app.installed': 'Installed',
  'tools.app.flagChecking': 'Checking',
  'tools.app.titleUpdates': 'App Updates',
  'tools.app.subChecking': 'Checking for app updates... (Current: {cur})',
  'tools.app.btnChecking': 'Checking...',
  'tools.app.infoChecking': 'Checking Update...',
  'tools.app.flagReady': 'Update Ready',
  'tools.app.titleUpdateVer': 'Update App ({ver})',
  'tools.app.subUpdateVer': 'A new version ({ver}) is ready to install. Your version: {cur}.',
  'tools.app.btnUpdateVer': 'Update to {ver}',
  'tools.app.flagOk': 'Up to Date',
  'tools.app.subUpToDate': 'Your app is up to date ({cur}). Tap to check again.',
  'tools.app.subUpToDateManual': 'Your app is up to date ({cur}).',
  'tools.app.btnCheck': 'Check for Updates',
  'tools.app.infoCheckVer': 'Check Updates ({cur})',
  'tools.app.subErrCheck': 'Current version: {cur} · Could not check right now. Tap to try again.',
  'tools.app.subErrNet': 'Current version: {cur} · No connection. Tap to try again.',

  'tools.att.title': 'Attendance Report',
  'tools.att.flag': 'Upcoming',
  'tools.att.soonFlag': 'Soon',
  'tools.att.sub': 'Monthly duty & attendance summary for branch staff.',
  'tools.att.btn': 'Preview Info',
  'tools.att.viewSub': 'Monthly branch staff duty & attendance tool is in preparation.',
  'tools.att.item1': 'Check monthly present, absent, and leave totals by Clock No.',
  'tools.att.item2': 'Review post-wise duty logs for G4S Cumilla Branch personnel.',
  'tools.att.item3': 'Generate clean printable attendance summaries.',
  'tools.att.backBtn': 'Back to Tools',

  'tools.dl.title': 'PF Inclusion Form',
  'tools.dl.sub': 'PDF Document · Tap to download',

  'tools.prefsKicker': 'Display & Language',
  'tools.theme.title': 'Theme',
  'tools.theme.sub': 'Switch between Light and Dark appearance.',
  'tools.theme.light': 'Light',
  'tools.theme.dark': 'Dark',
  'tools.lang.title': 'Language',
  'tools.lang.sub': 'Choose your preferred app language.',
  'tools.lang.en': 'English',
  'tools.lang.bn': 'বাংলা',

  'idcard.title': 'ID Card Form',
  'idcard.flag': '2 / Page',
  'idcard.sub': 'Auto-fill by Clock No, scan NID & print.',
  'idcard.guideBtn': 'Guide',
  'idcard.guideBtnTitle': 'How to use',
  'idcard.guide1': 'Enter 1 or 2 Clock Numbers to load Name, Rank & Joining Date automatically.',
  'idcard.guide2': 'Use Camera or Upload to read NID details and auto-fill Bangla Name, Address & NID.',
  'idcard.guide3': 'Preview the printable sheet and tap Share PDF to print or send.',
  'idcard.step1': '1. Clocks',
  'idcard.step2': '2. Scan & Edit',
  'idcard.step3': '3. Print / PDF',
  'idcard.clocksHeading': 'Clock Numbers',
  'idcard.clocksHint': '1 or 2 Staff',
  'idcard.clock1Label': 'Clock 1',
  'idcard.clock1Ph': 'e.g. 98450',
  'idcard.clock2Label': 'Clock 2',
  'idcard.clock2Ph': 'e.g. 38075',
  'idcard.reviewBtn': 'Review & Edit',
  'idcard.checkingBtn': 'Checking...',
  'idcard.resetBtn': 'Reset',
  'idcard.errNeedClock': 'Please enter at least one Clock Number before reviewing.',

  'idcard.reviewBanner': 'Verify Details & Scan NID',
  'idcard.step2Tag': 'Step 2',
  'idcard.p1Title': 'Personnel 1',
  'idcard.p2Title': 'Personnel 2',
  'idcard.clockPrefix': 'Clock: ',

  'idcard.nidTitle': 'AI NID Scan',
  'idcard.nidTipHtml':
    'Take a photo with <strong class="idcard-nid-tip-accent">Camera</strong> or <strong class="idcard-nid-tip-accent">Upload from Gallery</strong> to auto-fill Name, Address &amp; NID number.',
  'idcard.camBtn': 'Camera',
  'idcard.camBtnQueued': '2nd Photo (1/2)',
  'idcard.upBtn': 'Upload',
  'idcard.camPhoto1Badge': '1st Photo',
  'idcard.camNextTitle': 'Take 2nd Photo',
  'idcard.camNextSub': 'Auto-scans after capture',
  'idcard.scanNow1': 'Scan 1 Photo Now',
  'idcard.cancelBtn': 'Cancel',

  'idcard.f.name': '1. Name',
  'idcard.f.namePh': 'Full name in Bangla',
  'idcard.f.rank': '2. Rank',
  'idcard.f.rankPh': 'Rank',
  'idcard.f.clock': '3. Clock No',
  'idcard.f.clockPh': 'Clock No',
  'idcard.f.joining': '4. Joining Date',
  'idcard.f.joiningPh': 'DD-Month-YYYY',
  'idcard.f.phone': '5. Phone Number',
  'idcard.f.contactBtn': 'Contacts',
  'idcard.f.contactTitle': 'Pick number from phone contacts',
  'idcard.f.address': '6. Permanent Address',
  'idcard.f.addressPh': 'Village, Post Office, Police Station, District',
  'idcard.f.blood': '7. Blood Group',
  'idcard.f.bloodSelect': 'Select',
  'idcard.f.bloodAp': 'A Positive (A+)',
  'idcard.f.bloodAn': 'A Negative (A-)',
  'idcard.f.bloodBp': 'B Positive (B+)',
  'idcard.f.bloodBn': 'B Negative (B-)',
  'idcard.f.bloodOp': 'O Positive (O+)',
  'idcard.f.bloodOn': 'O Negative (O-)',
  'idcard.f.bloodABp': 'AB Positive (AB+)',
  'idcard.f.bloodABn': 'AB Negative (AB-)',
  'idcard.f.nid': '8. National ID (NID)',
  'idcard.f.nidPh': '10 or 17 digit NID',
  'idcard.f.type': '9. Job Type',
  'idcard.f.typePh': 'e.g. Permanent',
  'idcard.f.division': '10. Division',
  'idcard.f.divisionPh': 'Enter division',

  'idcard.previewBtn': 'Preview Form',
  'idcard.changeClocksBtn': 'Change Clocks',
  'idcard.readyBanner': 'Printable Form Ready',
  'idcard.readyFlag': 'Ready',
  'idcard.shareBtn': 'Share PDF',
  'idcard.preparingPdf': 'Preparing PDF...',
  'idcard.editAgainBtn': 'Edit Details',

  'idcard.pdfLibMissing':
    'PDF generator is still loading or blocked. Check internet connection and try again.',
  'idcard.sheetMissing': 'ID Card sheet element not found.',
  'idcard.pdfShareFallback':
    'Direct share is not available in this browser view, so {file} was downloaded instead.',
  'idcard.pdfShareErr': 'Could not generate PDF. Please check your connection and try again.',

  'idcard.scanLoading': 'Scanning NID card ({count} photo)...',
  'idcard.scanLoadingPlural': 'Scanning NID card ({count} photos)...',
  'idcard.scanStaticErr': 'AI NID scan is not available on static hosting. Please type details manually.',
  'idcard.scanHttpErr': 'Could not scan NID card (code {code}). Please enter manually.',
  'idcard.scanEmptyErr': 'Could not read any details from the NID photo.',
  'idcard.scanFailGeneric': 'NID scan failed. Please enter details manually.',
  'idcard.scanSuccessAll': 'Scan complete: {fields} filled.',
  'idcard.scanSuccessPartial': 'Filled: {fields}.',
  'idcard.scanFailNotNid': 'Scan failed: This does not appear to be a valid Bangladesh NID card.',
  'idcard.scanFailBlurry': 'Scan failed: Photo is blurry. Please upload a clearer photo.',
  'idcard.scanFailGlare': 'Scan failed: Too much glare or shadow on the card.',
  'idcard.scanFailCropped': 'Scan failed: Card edges are cut off. Capture the full card.',
  'idcard.scanFailBackOnly': 'Could not read back address — upload a clearer photo or include the front.',
  'idcard.scanFailUnreadable': 'Scan failed: Text unreadable. Upload a clearer photo or enter manually.',
  'idcard.fieldName': 'Name',
  'idcard.fieldNid': 'NID Number',
  'idcard.fieldAddress': 'Address',
  'idcard.fieldBlood': 'Blood Group',
  'idcard.issueNotNid': 'This photo does not look like a valid Bangladesh NID card',
  'idcard.issueNeedBack': 'Upload the back side of the NID card for Address',
  'idcard.issueUnclearBack': 'Clear photo of the back side was not found',
  'idcard.issueNeedFront': 'Upload the front side of the NID card for {target}',
  'idcard.issueBlurry': '{target} unreadable (photo blurry — retake in good light)',
  'idcard.issueGlare': '{target} unreadable (glare or dark shadow)',
  'idcard.issueCropped': '{target} unreadable (part of card is cropped)',
  'idcard.issueUnclear': '{target} could not be read clearly',
  'idcard.andJoin': ' & ',

  'contact.unsupported':
    'Direct Contact Picker works in Android Chrome only. Copy and paste the number here.',
  'contact.noNumber': 'No phone number found in this contact.',
  'contact.added': 'Added from contacts: {num}',
  'contact.chooseTitle': 'Select a number:',
  'contact.chooseTitleNamed': '{name} — select a number:',
  'contact.selected': 'Selected: {num}',
  'contact.cancelled': 'Could not read the selected contact. Try again or type manually.',

  'portal.title': 'Provident Fund Inclusion Application',
  'portal.subtitle': 'G4S Cumilla Branch · Employee Provident Fund',

  'setup.title': 'Connect Google Apps Script Backend',
  'setup.desc': 'Paste your deployed Web App URL below to test, or set APPS_SCRIPT_URL in script.js.',
  'setup.label': 'Apps Script Web App URL',
  'setup.saveBtn': 'Save URL',
  'setup.invalidUrl':
    'Please enter a valid Google Apps Script Web App URL starting with https://script.google.com/ and ending with /exec.',
  'setup.checking': 'Checking connection...',
  'setup.connected': 'Connected successfully.',
  'setup.errConnect':
    'Could not connect to that Web App URL. Verify it is deployed as "Execute as: Me" and "Who has access: Anyone". ({msg})',

  'lookup.verifiedTag': 'Verified Branch Directory',
  'lookup.title': 'Employee Verification',
  'lookup.desc': 'Enter your Clock Number to verify your service record and apply.',
  'lookup.label': 'Enter Clock Number',
  'lookup.placeholder': 'e.g. 7147',
  'lookup.searchBtn': 'Search',
  'lookup.searchingBtn': 'Searching...',
  'lookup.hint': 'Leading zeros preserved · Nothing saved until confirmed.',
  'lookup.loading': 'Checking Clock Number record...',
  'lookup.metaSync': 'Live Sheet Sync',
  'lookup.metaBranch': 'G4S Cumilla Branch',
  'lookup.pfTag': 'PF Member',
  'lookup.errEmpty': 'Please enter a Clock Number before searching.',
  'lookup.errNoUrl': 'Please connect your Google Apps Script Web App URL above first.',
  'lookup.errNotFound': 'Clock Number not found.',
  'lookup.errNetwork':
    'Unable to look up Clock Number right now. Please check your internet connection and try again.',

  'preview.title': 'Confirm Provident Fund Details',
  'preview.desc': 'Read-only record. Check details and tap Confirm & Save.',
  'preview.titleMember': 'Provident Fund Member Verified',
  'preview.descMember': 'Active Provident Fund record confirmed for this employee.',
  'preview.titleSummary': 'Employee Record Summary',
  'preview.descSummary': 'Review the eligibility status below or return home.',
  'preview.pfMemberTitle': 'Already a Provident Fund Member',
  'preview.pfMemberPrefix': 'Dear ',
  'preview.pfMemberSuffix': ', you are already an active Provident Fund member — no application needed.',
  'preview.employeeFallback': 'Employee',

  'preview.lblClock': 'Clock Number',
  'preview.lblName': 'Name',
  'preview.lblRank': 'Rank',
  'preview.lblEffective': 'Effective Date',
  'preview.lblJoining': 'Joining Date',
  'preview.lblServiceTill': 'Service till {date}',

  'preview.confirmBtn': 'Confirm & Save',
  'preview.savingBtn': 'Saving...',
  'preview.cancelBtn': 'Cancel',
  'preview.backHomeBtn': 'Back to Home',
  'preview.toolsBtn': 'Tools',

  'elig.alreadyMember': 'Dear {name}, you are already an active Provident Fund member.',
  'elig.duplicate': 'Clock Number "{clock}" has already been submitted{sl}. Duplicate submissions are not allowed.',
  'elig.missingJoining': 'Available information shown only. Joining date was not found, so submission is disabled.',
  'elig.notEligibleService':
    'Your service length is {len} (less than 1 year). You are not yet eligible for Provident Fund inclusion.',
  'elig.disabled': 'Submission is currently disabled for this record.',

  'submit.errNoUrl': 'Google Apps Script Web App URL is missing.',
  'submit.errFailed': 'Submission failed. Please try again.',
  'submit.errNetwork':
    'Network error while saving your submission. Please verify whether it was recorded before retrying.',

  'success.title': 'Provident Fund Application Saved',
  'success.desc': 'Your entry has been recorded in the Cumilla Branch applicant list.',
  'success.lblSubId': 'Submission ID',
  'success.lblTimestamp': 'Server Timestamp',
  'success.lblSl': 'Assigned SL',
  'success.lblClock': 'Clock Number',
  'success.lblName': 'Employee Name',
  'success.anotherBtn': 'Submit Another Employee',

  'aside.title': 'Application Steps',
  'aside.sub': 'Quick 3-step guide',
  'aside.s1Title': 'Search',
  'aside.s1Copy': 'Enter Clock Number.',
  'aside.s2Title': 'Verify',
  'aside.s2Copy': 'Check service details.',
  'aside.s3Title': 'Confirm',
  'aside.s3Copy': 'Provide the app hardcopy to branch.',
  'aside.ruleTitle': 'Service Length Rule',
  'aside.ruleCopy': 'Calculated up to the last day of the current month.',
  'aside.updateUrl': 'Update Connected Web App URL',

  'info.bannerLabel': 'Branch Portal Info',
  'info.closeAria': 'Close portal info',
  'info.tabPortal': 'Portal',
  'info.tabTools': 'Tools',
  'info.heading': 'G4S Cumilla PF Portal',
  'info.role': 'Provident Fund Inclusion & ID Card System',
  'info.location': 'G4S Secure Solutions · Cumilla Branch',
  'info.portalBox':
    'Built for G4S Cumilla Branch personnel to verify Clock Numbers, check service length up to month-end, and submit Provident Fund inclusion records accurately.',
  'info.statClockTitle': 'Clock',
  'info.statClockSub': 'Instant Lookup',
  'info.statMonthTitle': 'Month End',
  'info.statMonthSub': 'Service Cutoff',
  'info.statSheetTitle': 'Live Sheet',
  'info.statSheetSub': 'Cloud Record',
  'info.toolsBox':
    'Includes smart Bangla NID card scanning and ready-to-print ID Card forms for fast branch processing and sharing.',
  'info.statIdTitle': '2 per Page',
  'info.statIdSub': 'ID Card Form',
  'info.statScanTitle': 'Smart Scan',
  'info.statScanSub': 'NID Auto-Fill',
  'info.statFormTitle': 'Official Form',
  'info.statFormSub': 'Ready to Print',
  'info.stackLine': 'Employee Verification · Provident Fund · Smart NID Scan · Easy Print',
  'info.qLookup': 'PF Lookup',
  'info.qIdCard': 'ID Card Form',
  'info.qPdfForm': 'PF PDF Form',
  'info.qDownloadApp': 'Download App',
  'info.qAttendance': 'Attendance',
  'info.qDev': 'Abdullahil Kuafi',
  'info.closeBtn': 'Close',
  'info.foot': 'G4S Cumilla Branch · Provident Fund Inclusion Portal'
};

const BN = {
  'doc.title': 'প্রভিডেন্ট ফান্ড অন্তর্ভুক্তি পোর্টাল — জি৪এস কুমিল্লা ব্রাঞ্চ',
  'brand.title': 'জি৪এস কুমিল্লা ব্রাঞ্চ',
  'brand.sub': '৪৪/এ, জজ কোর্ট রোড, কুমিল্লা -৩৫০০',

  'nav.home': 'হোম',
  'nav.back': 'পিছনে',
  'nav.info': 'তথ্য',
  'nav.tools': 'টুলস',
  'nav.langLabel': 'ভাষা',
  'nav.themeAria': 'ডার্ক মোড পরিবর্তন করুন',
  'nav.themeTitle': 'লাইট / ডার্ক মোড পরিবর্তন',
  'nav.toolsAria': 'টুলস পেজ খুলুন',
  'nav.backAria': 'পিছনে যান',

  'notice.badge': 'নোটিশ',
  'notice.text':
    'টুলস মেনু থেকে পিএফ অন্তর্ভুক্তি ফর্মটি ডাউনলোড করা যাবে। \u00a0\u2022\u00a0 জি৪এস আইডি কার্ডের আবেদন মডিউল যোগ করা হয়েছে।',

  'update.flag': 'আপডেট',
  'update.title': 'অ্যাপ আপডেট উপলব্ধ',
  'update.titleVer': 'অ্যাপ আপডেট উপলব্ধ ({ver})',
  'update.sub': 'অ্যান্ড্রয়েড অ্যাপের নতুন সংস্করণ প্রস্তুত আছে।',
  'update.subVer': 'নতুন সংস্করণ প্রস্তুত (বর্তমান: {cur})। এখনই আপডেট করুন।',
  'update.btn': 'আপডেট করুন',
  'update.dismissAria': 'আপডেট বার্তা বন্ধ করুন',

  'tools.title': 'টুলস',
  'tools.desc': 'শুরু করতে নিচের যেকোনো একটি অপশন নির্বাচন করুন।',
  'tools.kicker': 'ব্রাঞ্চ কার্যক্রম',

  'tools.idcard.title': 'আইডি কার্ড আবেদন ফর্ম',
  'tools.idcard.flag': 'নতুন',
  'tools.idcard.sub': 'ক্লক নং ও এনআইডি স্ক্যান দিয়ে আইডি কার্ড ফর্ম পূরণ করুন।',
  'tools.idcard.btn': 'ফর্ম খুলুন',

  'tools.form.title': 'অফিসিয়াল ফর্ম ডাউনলোড',
  'tools.form.flag': 'ফর্ম',
  'tools.form.sub': 'প্রিন্টযোগ্য প্রভিডেন্ট ফান্ড অন্তর্ভুক্তি ফর্ম।',
  'tools.form.btn': 'ফর্ম দেখুন',

  'tools.app.title': 'অ্যাপ ডাউনলোড',
  'tools.app.flag': 'মোবাইল অ্যাপ',
  'tools.app.sub': 'আপনার অ্যান্ড্রয়েড ফোনে জি৪এস কুমিল্লা অ্যাপ ইনস্টল করুন।',
  'tools.app.btn': 'অ্যাপ ডাউনলোড',
  'tools.app.installed': 'ইনস্টলকৃত',
  'tools.app.flagChecking': 'যাচাই চলছে',
  'tools.app.titleUpdates': 'অ্যাপ আপডেট',
  'tools.app.subChecking': 'অ্যাপ আপডেট খোঁজা হচ্ছে... (বর্তমান: {cur})',
  'tools.app.btnChecking': 'খোঁজা হচ্ছে...',
  'tools.app.infoChecking': 'আপডেট খোঁজা হচ্ছে...',
  'tools.app.flagReady': 'আপডেট প্রস্তুত',
  'tools.app.titleUpdateVer': 'অ্যাপ আপডেট ({ver})',
  'tools.app.subUpdateVer': 'নতুন সংস্করণ ({ver}) ইনস্টলের জন্য প্রস্তুত। আপনার সংস্করণ: {cur}।',
  'tools.app.btnUpdateVer': 'আপডেট করুন ({ver})',
  'tools.app.flagOk': 'হালনাগাদ',
  'tools.app.subUpToDate': 'আপনার অ্যাপটি হালনাগাদ আছে ({cur})। আবার যাচাই করতে ট্যাপ করুন।',
  'tools.app.subUpToDateManual': 'আপনার অ্যাপটি হালনাগাদ আছে ({cur})।',
  'tools.app.btnCheck': 'আপডেট যাচাই করুন',
  'tools.app.infoCheckVer': 'আপডেট যাচাই ({cur})',
  'tools.app.subErrCheck': 'বর্তমান সংস্করণ: {cur} · এখনই যাচাই করা যায়নি। আবার চেষ্টা করতে ট্যাপ করুন।',
  'tools.app.subErrNet': 'বর্তমান সংস্করণ: {cur} · ইন্টারনেট সংযোগ নেই। আবার চেষ্টা করতে ট্যাপ করুন।',

  'tools.att.title': 'হাজিরা রিপোর্ট',
  'tools.att.flag': 'শীঘ্রই আসছে',
  'tools.att.soonFlag': 'শীঘ্রই',
  'tools.att.sub': 'ব্রাঞ্চ কর্মীদের মাসিক ডিউটি ও হাজিরার সারসংক্ষেপ।',
  'tools.att.btn': 'তথ্য দেখুন',
  'tools.att.viewSub': 'ব্রাঞ্চ কর্মীদের মাসিক ডিউটি ও হাজিরা টুলটি বর্তমানে প্রস্তুত করা হচ্ছে।',
  'tools.att.item1': 'ক্লক নং অনুযায়ী মাসিক উপস্থিতি, অনুপস্থিতি ও ছুটির হিসাব দেখুন।',
  'tools.att.item2': 'জি৪এস কুমিল্লা ব্রাঞ্চের পোস্টভিত্তিক ডিউটি তথ্য পর্যালোচনা করুন।',
  'tools.att.item3': 'প্রিন্টের জন্য পরিচ্ছন্ন হাজিরা সারসংক্ষেপ তৈরি করুন।',
  'tools.att.backBtn': 'টুলসে ফিরে যান',

  'tools.dl.title': 'পিএফ অন্তর্ভুক্তি ফর্ম',
  'tools.dl.sub': 'পিডিএফ ডকুমেন্ট · ডাউনলোড করতে ট্যাপ করুন',

  'tools.prefsKicker': 'ডিসপ্লে ও ভাষা',
  'tools.theme.title': 'থিম',
  'tools.theme.sub': 'হালকা ও ডার্ক মোডের মধ্যে পরিবর্তন করুন।',
  'tools.theme.light': 'হালকা',
  'tools.theme.dark': 'ডার্ক',
  'tools.lang.title': 'ভাষা',
  'tools.lang.sub': 'অ্যাপের পছন্দের ভাষা নির্বাচন করুন।',
  'tools.lang.en': 'English',
  'tools.lang.bn': 'বাংলা',

  'idcard.title': 'আইডি কার্ড ফর্ম',
  'idcard.flag': '২টি / পাতা',
  'idcard.sub': 'ক্লক নং দিয়ে তথ্য আনুন, এনআইডি স্ক্যান ও প্রিন্ট করুন।',
  'idcard.guideBtn': 'নির্দেশিকা',
  'idcard.guideBtnTitle': 'ব্যবহারবিধি',
  'idcard.guide1': '১ বা ২টি ক্লক নম্বর লিখলে নাম, পদবী ও যোগদানের তারিখ স্বয়ংক্রিয়ভাবে যুক্ত হবে।',
  'idcard.guide2': 'ক্যামেরা বা আপলোড ব্যবহার করে এনআইডি থেকে বাংলা নাম, ঠিকানা ও এনআইডি নম্বর অটো-ফিল করুন।',
  'idcard.guide3': 'ফর্ম প্রিভিউ দেখে প্রিন্ট বা শেয়ার পিডিএফ বাটনে ট্যাপ করুন।',
  'idcard.step1': '১. ক্লক নং',
  'idcard.step2': '২. স্ক্যান ও এডিট',
  'idcard.step3': '৩. প্রিন্ট / পিডিএফ',
  'idcard.clocksHeading': 'ক্লক নম্বর',
  'idcard.clocksHint': '১ বা ২ জন',
  'idcard.clock1Label': 'ক্লক ১',
  'idcard.clock1Ph': 'যেমন: 98450',
  'idcard.clock2Label': 'ক্লক ২',
  'idcard.clock2Ph': 'যেমন: 38075',
  'idcard.reviewBtn': 'যাচাই ও সম্পাদনা',
  'idcard.checkingBtn': 'যাচাই হচ্ছে...',
  'idcard.resetBtn': 'রিসেট',
  'idcard.errNeedClock': 'যাচাই করার আগে অন্তত একটি ক্লক নম্বর লিখুন।',

  'idcard.reviewBanner': 'তথ্য যাচাই ও এনআইডি স্ক্যান',
  'idcard.step2Tag': 'ধাপ ২',
  'idcard.p1Title': 'সদস্য ১',
  'idcard.p2Title': 'সদস্য ২',
  'idcard.clockPrefix': 'ক্লক: ',

  'idcard.nidTitle': 'এআই এনআইডি স্ক্যান',
  'idcard.nidTipHtml':
    'স্বয়ংক্রিয়ভাবে নাম, ঠিকানা ও NID নম্বর যুক্ত করতে আপনার NID কার্ডের ছবি <strong class="idcard-nid-tip-accent">ক্যামেরায় তুলুন</strong> অথবা <strong class="idcard-nid-tip-accent">গ্যালারি থেকে ছবি আপলোড</strong> করুন।',
  'idcard.camBtn': 'ক্যামেরা',
  'idcard.camBtnQueued': '২য় ছবি (১/২)',
  'idcard.upBtn': 'আপলোড',
  'idcard.camPhoto1Badge': '১ম ছবি',
  'idcard.camNextTitle': '২য় ছবি তুলুন',
  'idcard.camNextSub': 'তুললেই স্বয়ংক্রিয় স্ক্যান',
  'idcard.scanNow1': '১ ছবিতেই স্ক্যান করুন',
  'idcard.cancelBtn': 'বাতিল',

  'idcard.f.name': '1. নাম (Name)',
  'idcard.f.namePh': 'বাংলায় পূর্ণ নাম লিখুন',
  'idcard.f.rank': '2. পদবী (Rank)',
  'idcard.f.rankPh': 'পদবী',
  'idcard.f.clock': '3. ক্লক নং (Clock)',
  'idcard.f.clockPh': 'ক্লক নং',
  'idcard.f.joining': '4. যোগদানের তারিখ',
  'idcard.f.joiningPh': 'দিন-মাস-বছর',
  'idcard.f.phone': '5. ফোন নাম্বার',
  'idcard.f.contactBtn': 'কন্টাক্ট',
  'idcard.f.contactTitle': 'ফোনের কন্টাক্টস থেকে নম্বর নিন',
  'idcard.f.address': '6. স্থায়ী ঠিকানা',
  'idcard.f.addressPh': 'গ্রাম, ডাকঘর, থানা, জেলা',
  'idcard.f.blood': '7. রক্তের গ্রুপ',
  'idcard.f.bloodSelect': 'নির্বাচন করুন',
  'idcard.f.bloodAp': 'এ পজিটিভ (A+)',
  'idcard.f.bloodAn': 'এ নেগেটিভ (A-)',
  'idcard.f.bloodBp': 'বি পজিটিভ (B+)',
  'idcard.f.bloodBn': 'বি নেগেটিভ (B-)',
  'idcard.f.bloodOp': 'ও পজিটিভ (O+)',
  'idcard.f.bloodOn': 'ও নেগেটিভ (O-)',
  'idcard.f.bloodABp': 'এবি পজিটিভ (AB+)',
  'idcard.f.bloodABn': 'এবি নেগেটিভ (AB-)',
  'idcard.f.nid': '8. জাতীয় পরিচয়পত্র',
  'idcard.f.nidPh': '১০ বা ১৭ ডিজিট NID',
  'idcard.f.type': '9. কাজের ধরন',
  'idcard.f.typePh': 'যেমন: স্থায়ী',
  'idcard.f.division': '10. বিভাগ',
  'idcard.f.divisionPh': 'বিভাগ লিখুন',

  'idcard.previewBtn': 'ফর্ম প্রিভিউ',
  'idcard.changeClocksBtn': 'ক্লক পরিবর্তন',
  'idcard.readyBanner': 'প্রিন্টের জন্য ফর্ম প্রস্তুত',
  'idcard.readyFlag': 'প্রস্তুত',
  'idcard.shareBtn': 'পিডিএফ শেয়ার করুন',
  'idcard.preparingPdf': 'পিডিএফ তৈরি হচ্ছে...',
  'idcard.editAgainBtn': 'তথ্য সম্পাদনা',

  'idcard.pdfLibMissing': 'পিডিএফ জেনারেটর এখনো লোড হচ্ছে বা ব্লক রয়েছে। ইন্টারনেট সংযোগ পরীক্ষা করুন।',
  'idcard.sheetMissing': 'আইডি কার্ড শিট পাওয়া যায়নি।',
  'idcard.pdfShareFallback':
    'এই ব্রাউজারে সরাসরি শেয়ার সুবিধা নেই, তাই {file} ডাউনলোড করা হয়েছে।',
  'idcard.pdfShareErr': 'পিডিএফ তৈরি করা যায়নি। অনুগ্রহ করে সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।',

  'idcard.scanLoading': 'এনআইডি কার্ড স্ক্যান করা হচ্ছে ({count}টি ছবি)...',
  'idcard.scanLoadingPlural': 'এনআইডি কার্ড স্ক্যান করা হচ্ছে ({count}টি ছবি)...',
  'idcard.scanStaticErr': 'স্ট্যাটিক হোস্টিংয়ে এআই এনআইডি স্ক্যান চালু নেই। অনুগ্রহ করে হাতে তথ্য লিখুন।',
  'idcard.scanHttpErr': 'এনআইডি কার্ড স্ক্যান করা যায়নি (কোড {code})। অনুগ্রহ করে হাতে লিখুন।',
  'idcard.scanEmptyErr': 'এনআইডি ছবি থেকে কোনো তথ্য পাওয়া যায়নি।',
  'idcard.scanFailGeneric': 'এনআইডি স্ক্যান ব্যর্থ হয়েছে। অনুগ্রহ করে হাতে লিখুন।',
  'idcard.scanSuccessAll': 'স্ক্যান সম্পন্ন: {fields} যুক্ত হয়েছে।',
  'idcard.scanSuccessPartial': 'যুক্ত হয়েছে: {fields}।',
  'idcard.scanFailNotNid': 'স্ক্যান ব্যর্থ: ছবিটি বাংলাদেশের বৈধ এনআইডি কার্ড বলে মনে হচ্ছে না।',
  'idcard.scanFailBlurry': 'স্ক্যান ব্যর্থ: ছবি অস্পষ্ট হওয়ায় পড়া যায়নি। স্পষ্ট ছবি দিন।',
  'idcard.scanFailGlare': 'স্ক্যান ব্যর্থ: অতিরিক্ত আলো বা ছায়ার কারণে লেখা পড়া যায়নি।',
  'idcard.scanFailCropped': 'স্ক্যান ব্যর্থ: কার্ডের অংশ কাটা পড়ায় লেখা পড়া যায়নি।',
  'idcard.scanFailBackOnly': 'পেছনের ঠিকানা পড়া যায়নি — স্পষ্ট ছবি দিন অথবা সামনের অংশও যোগ করুন।',
  'idcard.scanFailUnreadable': 'স্ক্যান ব্যর্থ: লেখা পড়া যায়নি। স্পষ্ট ছবি দিন অথবা হাতে লিখুন।',
  'idcard.fieldName': 'নাম',
  'idcard.fieldNid': 'এনআইডি নম্বর',
  'idcard.fieldAddress': 'ঠিকানা',
  'idcard.fieldBlood': 'রক্তের গ্রুপ',
  'idcard.issueNotNid': 'ছবিটি বাংলাদেশের বৈধ এনআইডি কার্ড বলে মনে হচ্ছে না',
  'idcard.issueNeedBack': 'ঠিকানার জন্য এনআইডির পেছনের অংশের ছবি দিন',
  'idcard.issueUnclearBack': 'পেছনের অংশের স্পষ্ট ছবি পাওয়া যায়নি',
  'idcard.issueNeedFront': '{target}-এর জন্য এনআইডির সামনের অংশের ছবি দিন',
  'idcard.issueBlurry': '{target} পড়া যায়নি (ছবি অস্পষ্ট — স্পষ্ট আলোতে আবার দিন)',
  'idcard.issueGlare': '{target} পড়া যায়নি (অতিরিক্ত আলো বা ছায়া পড়েছে)',
  'idcard.issueCropped': '{target} পড়া যায়নি (ছবিতে অংশ কাটা পড়েছে)',
  'idcard.issueUnclear': '{target} স্পষ্টভাবে পড়া যায়নি',
  'idcard.andJoin': ' ও ',

  'contact.unsupported':
    'সরাসরি কন্টাক্ট পিকার কেবল Android Chrome-এ কাজ করে। এখানে নম্বর কপি করে পেস্ট করুন।',
  'contact.noNumber': 'এই কন্টাক্টে কোনো ফোন নম্বর পাওয়া যায়নি।',
  'contact.added': 'কন্টাক্ট থেকে যুক্ত: {num}',
  'contact.chooseTitle': 'নম্বর নির্বাচন করুন:',
  'contact.chooseTitleNamed': '{name} — নম্বর নির্বাচন করুন:',
  'contact.selected': 'যুক্ত হয়েছে: {num}',
  'contact.cancelled': 'নির্বাচিত কন্টাক্ট পড়া যায়নি। আবার চেষ্টা করুন অথবা হাতে লিখুন।',

  'portal.title': 'প্রভিডেন্ট ফান্ড অন্তর্ভুক্তি আবেদন',
  'portal.subtitle': 'জি৪এস কুমিল্লা ব্রাঞ্চ · কর্মচারী প্রভিডেন্ট ফান্ড',

  'setup.title': 'গুগল অ্যাপস স্ক্রিপ্ট ব্যাকএন্ড সংযোগ',
  'setup.desc': 'পরীক্ষা করতে আপনার ওয়েব অ্যাপ URL নিচে দিন অথবা script.js ফাইলে APPS_SCRIPT_URL সেট করুন।',
  'setup.label': 'অ্যাপস স্ক্রিপ্ট ওয়েব অ্যাপ URL',
  'setup.saveBtn': 'URL সংরক্ষণ',
  'setup.invalidUrl':
    'অনুগ্রহ করে https://script.google.com/ দিয়ে শুরু এবং /exec দিয়ে শেষ হওয়া সঠিক URL দিন।',
  'setup.checking': 'সংযোগ যাচাই করা হচ্ছে...',
  'setup.connected': 'সফলভাবে সংযুক্ত হয়েছে।',
  'setup.errConnect': 'উক্ত ওয়েব অ্যাপ URL-এর সাথে সংযোগ করা যায়নি। ({msg})',

  'lookup.verifiedTag': 'যাচাইকৃত ব্রাঞ্চ ডিরেক্টরি',
  'lookup.title': 'কর্মচারী যাচাই',
  'lookup.desc': 'আপনার চাকরির তথ্য যাচাই ও আবেদন করতে ক্লক নম্বর লিখুন।',
  'lookup.label': 'ক্লক নম্বর লিখুন',
  'lookup.placeholder': 'যেমন: 7147',
  'lookup.searchBtn': 'অনুসন্ধান',
  'lookup.searchingBtn': 'খোঁজা হচ্ছে...',
  'lookup.hint': 'শুরুর শূন্য অক্ষুণ্ণ থাকবে · নিশ্চিত না করা পর্যন্ত কিছু সংরক্ষিত হবে না।',
  'lookup.loading': 'ক্লক নম্বরের তথ্য যাচাই করা হচ্ছে...',
  'lookup.metaSync': 'লাইভ শিট সিঙ্ক',
  'lookup.metaBranch': 'জি৪এস কুমিল্লা ব্রাঞ্চ',
  'lookup.pfTag': 'পিএফ সদস্য',
  'lookup.errEmpty': 'অনুসন্ধান করার আগে একটি ক্লক নম্বর লিখুন।',
  'lookup.errNoUrl': 'প্রথমে উপরে আপনার গুগল অ্যাপস স্ক্রিপ্ট ওয়েব অ্যাপ URL সংযুক্ত করুন।',
  'lookup.errNotFound': 'ক্লক নম্বর পাওয়া যায়নি।',
  'lookup.errNetwork':
    'এই মুহূর্তে ক্লক নম্বর যাচাই করা যাচ্ছে না। অনুগ্রহ করে ইন্টারনেট সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।',

  'preview.title': 'প্রভিডেন্ট ফান্ড তথ্য নিশ্চিত করুন',
  'preview.desc': 'তথ্য যাচাই করে নিচে Confirm & Save বাটনে ট্যাপ করুন।',
  'preview.titleMember': 'প্রভিডেন্ট ফান্ড সদস্য যাচাইকৃত',
  'preview.descMember': 'এই কর্মচারীর সক্রিয় প্রভিডেন্ট ফান্ড রেকর্ড নিশ্চিত করা হয়েছে।',
  'preview.titleSummary': 'কর্মচারীর তথ্যের সারসংক্ষেপ',
  'preview.descSummary': 'নিচে যোগ্যতার তথ্য দেখুন অথবা হোমে ফিরে যান।',
  'preview.pfMemberTitle': 'ইতিমধ্যেই প্রভিডেন্ট ফান্ড সদস্য',
  'preview.pfMemberPrefix': 'সম্মানিত ',
  'preview.pfMemberSuffix': ', আপনি ইতিমধ্যেই একজন সক্রিয় প্রভিডেন্ট ফান্ড সদস্য — নতুন আবেদনের প্রয়োজন নেই।',
  'preview.employeeFallback': 'কর্মচারী',

  'preview.lblClock': 'ক্লক নম্বর',
  'preview.lblName': 'নাম',
  'preview.lblRank': 'পদবী',
  'preview.lblEffective': 'কার্যকর তারিখ',
  'preview.lblJoining': 'যোগদানের তারিখ',
  'preview.lblServiceTill': '{date} পর্যন্ত চাকরি',

  'preview.confirmBtn': 'নিশ্চিত ও সংরক্ষণ',
  'preview.savingBtn': 'সংরক্ষণ হচ্ছে...',
  'preview.cancelBtn': 'বাতিল',
  'preview.backHomeBtn': 'হোমে ফিরুন',
  'preview.toolsBtn': 'টুলস',

  'elig.alreadyMember': 'সম্মানিত {name}, আপনি ইতিমধ্যেই একজন সক্রিয় প্রভিডেন্ট ফান্ড সদস্য।',
  'elig.duplicate': 'ক্লক নম্বর "{clock}" ইতিমধ্যেই জমা দেওয়া হয়েছে{sl}। পুনরায় আবেদন গ্রহণযোগ্য নয়।',
  'elig.missingJoining': 'প্রাপ্ত তথ্য দেখানো হয়েছে। যোগদানের তারিখ না থাকায় আবেদন জমা বন্ধ রয়েছে।',
  'elig.notEligibleService':
    'আপনার চাকরির মেয়াদ {len} (১ বছরের কম)। আপনি এখনো প্রভিডেন্ট ফান্ড অন্তর্ভুক্তির জন্য যোগ্য নন।',
  'elig.disabled': 'এই রেকর্ডের জন্য আবেদন বর্তমানে বন্ধ রয়েছে।',

  'submit.errNoUrl': 'গুগল অ্যাপস স্ক্রিপ্ট ওয়েব অ্যাপ URL অনুপস্থিত।',
  'submit.errFailed': 'আবেদন জমা ব্যর্থ হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।',
  'submit.errNetwork':
    'আবেদন সংরক্ষণের সময় নেটওয়ার্ক ত্রুটি হয়েছে। পুনরায় চেষ্টা করার আগে তালিকা যাচাই করুন।',

  'success.title': 'প্রভিডেন্ট ফান্ড আবেদন সংরক্ষিত হয়েছে',
  'success.desc': 'আপনার তথ্য কুমিল্লা ব্রাঞ্চের আবেদন তালিকায় সংরক্ষিত হয়েছে।',
  'success.lblSubId': 'আবেদন আইডি',
  'success.lblTimestamp': 'সার্ভার সময়',
  'success.lblSl': 'নির্ধারিত ক্রমিক',
  'success.lblClock': 'ক্লক নম্বর',
  'success.lblName': 'কর্মচারীর নাম',
  'success.anotherBtn': 'আরেকজন কর্মীর আবেদন করুন',

  'aside.title': 'আবেদনের ধাপসমূহ',
  'aside.sub': 'সহজ ৩ ধাপের নির্দেশিকা',
  'aside.s1Title': 'অনুসন্ধান',
  'aside.s1Copy': 'ক্লক নম্বর লিখুন।',
  'aside.s2Title': 'যাচাই',
  'aside.s2Copy': 'চাকরির তথ্য পরীক্ষা করুন।',
  'aside.s3Title': 'নিশ্চিতকরণ',
  'aside.s3Copy': 'আবেদনের প্রিন্ট কপি ব্রাঞ্চে জমা দিন।',
  'aside.ruleTitle': 'চাকরিকাল হিসাবের নিয়ম',
  'aside.ruleCopy': 'চলতি মাসের শেষ দিন পর্যন্ত চাকরির মেয়াদ হিসাব করা হয়।',
  'aside.updateUrl': 'সংযুক্ত ওয়েব অ্যাপ URL পরিবর্তন করুন',

  'info.bannerLabel': 'ব্রাঞ্চ পোর্টাল তথ্য',
  'info.closeAria': 'পোর্টাল তথ্য বন্ধ করুন',
  'info.tabPortal': 'পোর্টাল',
  'info.tabTools': 'টুলস',
  'info.heading': 'জি৪এস কুমিল্লা পিএফ পোর্টাল',
  'info.role': 'প্রভিডেন্ট ফান্ড অন্তর্ভুক্তি ও আইডি কার্ড সিস্টেম',
  'info.location': 'জি৪এস সিকিউর সলিউশনস · কুমিল্লা ব্রাঞ্চ',
  'info.portalBox':
    'জি৪এস কুমিল্লা ব্রাঞ্চের কর্মীদের ক্লক নম্বর যাচাই, মাসশেষ পর্যন্ত চাকরিকাল গণনা এবং প্রভিডেন্ট ফান্ড অন্তর্ভুক্তির তথ্য নির্ভুলভাবে জমা দেওয়ার জন্য নির্মিত।',
  'info.statClockTitle': 'ক্লক নং',
  'info.statClockSub': 'তাৎক্ষণিক খোঁজ',
  'info.statMonthTitle': 'মাসশেষ',
  'info.statMonthSub': 'চাকরিকাল সীমা',
  'info.statSheetTitle': 'লাইভ শিট',
  'info.statSheetSub': 'ক্লাউড রেকর্ড',
  'info.toolsBox':
    'দ্রুত ব্রাঞ্চ কার্যক্রমের জন্য স্মার্ট বাংলা এনআইডি কার্ড স্ক্যান এবং প্রিন্টযোগ্য আইডি কার্ড ফর্ম সুবিধা রয়েছে।',
  'info.statIdTitle': '২টি / পাতা',
  'info.statIdSub': 'আইডি কার্ড ফর্ম',
  'info.statScanTitle': 'স্মার্ট স্ক্যান',
  'info.statScanSub': 'এনআইডি অটো-ফিল',
  'info.statFormTitle': 'অফিসিয়াল ফর্ম',
  'info.statFormSub': 'প্রিন্টের জন্য প্রস্তুত',
  'info.stackLine': 'কর্মী যাচাই · প্রভিডেন্ট ফান্ড · স্মার্ট এনআইডি স্ক্যান · সহজ প্রিন্ট',
  'info.qLookup': 'পিএফ খোঁজ',
  'info.qIdCard': 'আইডি কার্ড ফর্ম',
  'info.qPdfForm': 'পিএফ পিডিএফ ফর্ম',
  'info.qDownloadApp': 'অ্যাপ ডাউনলোড',
  'info.qAttendance': 'হাজিরা',
  'info.qDev': 'আবদুল্লাহিল কুয়াফি',
  'info.closeBtn': 'বন্ধ করুন',
  'info.foot': 'জি৪এস কুমিল্লা ব্রাঞ্চ · প্রভিডেন্ট ফান্ড অন্তর্ভুক্তি পোর্টাল'
};

export const TRANSLATIONS = { en: EN, bn: BN };

let currentLang = 'en';

export function getSavedLang() {
  try {
    const saved = localStorage.getItem(STORAGE_LANG_KEY);
    if (saved === 'bn' || saved === 'en') return saved;
  } catch (_) {
    // Ignore storage read restrictions
  }
  return 'en';
}

export function getCurrentLang() {
  return currentLang;
}

export function setCurrentLangState(lang) {
  currentLang = lang === 'bn' ? 'bn' : 'en';
  try {
    localStorage.setItem(STORAGE_LANG_KEY, currentLang);
  } catch (_) {
    // Ignore storage write restrictions
  }
  return currentLang;
}

export function t(key, vars) {
  const dict = TRANSLATIONS[currentLang] || EN;
  let str = dict[key] !== undefined ? dict[key] : EN[key] !== undefined ? EN[key] : key;
  if (vars && typeof vars === 'object') {
    Object.keys(vars).forEach((k) => {
      str = str.split('{' + k + '}').join(String(vars[k] ?? ''));
    });
  }
  return str;
}

export function applyDomTranslations() {
  document.documentElement.lang = currentLang === 'bn' ? 'bn' : 'en';
  document.title = t('doc.title');

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (key) el.textContent = t(key);
  });

  document.querySelectorAll('[data-i18n-html]').forEach((el) => {
    const key = el.getAttribute('data-i18n-html');
    if (key) el.innerHTML = t(key);
  });

  document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    const key = el.getAttribute('data-i18n-placeholder');
    if (key) el.setAttribute('placeholder', t(key));
  });

  document.querySelectorAll('[data-i18n-title]').forEach((el) => {
    const key = el.getAttribute('data-i18n-title');
    if (key) el.setAttribute('title', t(key));
  });

  document.querySelectorAll('[data-i18n-aria-label]').forEach((el) => {
    const key = el.getAttribute('data-i18n-aria-label');
    if (key) el.setAttribute('aria-label', t(key));
  });
}
