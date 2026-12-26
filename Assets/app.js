// 1. Live Weight Readout Simulator
const liveWeightEl = document.getElementById('liveWeight');
const stabilityBadge = document.getElementById('stabilityBadge');
const toggleSimBtn = document.getElementById('toggleSimBtn');
const weightSamples = ['057040', '057040', '057030', '057040', '057050', '057040'];
let sampleIdx = 0;
let isSimRunning = true;

setInterval(() => {
  if (!isSimRunning) return;
  sampleIdx = (sampleIdx + 1) % weightSamples.length;
  const val = weightSamples[sampleIdx];
  liveWeightEl.textContent = val;
  const stable = val === '057040';
  stabilityBadge.className = stable ? 'small font-mono text-success mt-2' : 'small font-mono text-warning mt-2';
  stabilityBadge.innerHTML = stable
    ? '<i class="bi bi-check-circle-fill me-1"></i>STABLE • AUTO-CAPTURE READY'
    : '<i class="bi bi-arrow-repeat me-1"></i>SETTLING • READING STREAM';
}, 1700);

toggleSimBtn.addEventListener('click', () => {
  isSimRunning = !isSimRunning;
  if (isSimRunning) {
    toggleSimBtn.innerHTML = '<i class="bi bi-pause-fill me-1"></i> Pause Simulation';
    toggleSimBtn.classList.replace('btn-warning', 'btn-outline-warning');
  } else {
    toggleSimBtn.innerHTML = '<i class="bi bi-play-fill me-1"></i> Resume Simulation';
    toggleSimBtn.classList.replace('btn-outline-warning', 'btn-warning');
  }
});

// 2. Slip Mode Toggle
const slipSheet = document.getElementById('slipSheet');
const btnBlankMode = document.getElementById('btnBlankMode');
const btnPreprintedMode = document.getElementById('btnPreprintedMode');

function setSlipMode(mode) {
  if (mode === 'preprinted') {
    slipSheet.classList.add('preprinted-mode');
    btnPreprintedMode.classList.replace('btn-outline-light', 'btn-amber');
    btnBlankMode.classList.replace('btn-amber', 'btn-outline-light');
  } else {
    slipSheet.classList.remove('preprinted-mode');
    btnBlankMode.classList.replace('btn-outline-light', 'btn-amber');
    btnPreprintedMode.classList.replace('btn-amber', 'btn-outline-light');
  }
}

btnBlankMode.addEventListener('click', () => setSlipMode('blank'));
btnPreprintedMode.addEventListener('click', () => setSlipMode('preprinted'));

// 3. X/Y Offset Calibration Sliders
const offsetX = document.getElementById('offsetX');
const offsetY = document.getElementById('offsetY');
const offsetXVal = document.getElementById('offsetXVal');
const offsetYVal = document.getElementById('offsetYVal');
const btnResetOffset = document.getElementById('btnResetOffset');

function applyOffsets() {
  slipSheet.style.setProperty('--offset-x', offsetX.value);
  slipSheet.style.setProperty('--offset-y', offsetY.value);
  offsetXVal.textContent = `${offsetX.value} mm`;
  offsetYVal.textContent = `${offsetY.value} mm`;
}

offsetX.addEventListener('input', applyOffsets);
offsetY.addEventListener('input', applyOffsets);
btnResetOffset.addEventListener('click', () => {
  offsetX.value = 0;
  offsetY.value = 0;
  applyOffsets();
});

const inquiryForm = document.getElementById('inquiryForm');
const formFeedback = document.getElementById('formFeedback');
const reqPhoneEl = document.getElementById('reqPhone');
const phoneErrorEl = document.getElementById('phoneError');

function normalizePhone(raw) {
  const cleaned = raw.replace(/[\s()-]/g, '');
  if (/^(\+91|91)?[6-9]\d{9}$/.test(cleaned)) {
    const tenDigit = cleaned.replace(/^(\+91|91)/, '');
    if (/^(\d)\1{9}$/.test(tenDigit)) return null;
    return tenDigit;
  }
  if (/^\+[1-9]\d{7,14}$/.test(cleaned)) return cleaned;
  return null;
}

function validatePhoneField() {
  const val = reqPhoneEl.value.trim();
  const normalized = normalizePhone(val);
  if (!normalized) {
    reqPhoneEl.classList.add('is-invalid');
    reqPhoneEl.setAttribute('aria-invalid', 'true');
    //phoneErrorEl.textContent = 'Please add a valid phone number.';
    phoneErrorEl.textContent = 'Please add a valid phone number (10-digit mobile or +91 format).';
    return null;
  }
  reqPhoneEl.classList.remove('is-invalid');
  reqPhoneEl.setAttribute('aria-invalid', 'false');
  return normalized;
}

reqPhoneEl.addEventListener('input', () => {
  if (reqPhoneEl.classList.contains('is-invalid')) validatePhoneField();
});
reqPhoneEl.addEventListener('blur', validatePhoneField);

const reqNameEl = document.getElementById('reqName');
const nameErrorEl = document.getElementById('nameError');

reqNameEl.addEventListener('input', () => {
  if (reqNameEl.value.trim()) {
    reqNameEl.classList.remove('is-invalid');
    reqNameEl.setAttribute('aria-invalid', 'false');
  }
});

inquiryForm.addEventListener('submit', (e) => {
  e.preventDefault();

  const name = reqNameEl.value.trim();
  if (!name) {
    reqNameEl.classList.add('is-invalid');
    reqNameEl.setAttribute('aria-invalid', 'true');
    if (nameErrorEl) nameErrorEl.textContent = 'Please enter your full name.';
    reqNameEl.focus();
    return;
  }

  const phone = validatePhoneField();
  if (!phone) {
    reqPhoneEl.focus();
    return;
  }

  //const name = document.getElementById('reqName').value.trim();
  const org = document.getElementById('reqOrg').value.trim() || 'N/A';
  const notes = document.getElementById('reqNotes').value.trim() || 'Requesting a demo.';

  const subject = encodeURIComponent(`Demo Request - weighbridge_PBMS (${name})`);
  const body = encodeURIComponent(
    `Name: ${name}\nPhone/WhatsApp: ${phone}\nOrganization: ${org}\n\nMessage:\n${notes}`
  );

  formFeedback.classList.remove('d-none');
  window.location.href = `mailto:smitpatel4488@gmail.com?subject=${subject}&body=${body}`;
});

// 5. Screenshot Lightbox Modal
const shotModal = document.getElementById('shotModal');
shotModal?.addEventListener('show.bs.modal', (event) => {
  const trigger = event.relatedTarget;
  if (!trigger) return;
  document.getElementById('shotModalTitle').textContent = trigger.getAttribute('data-title') || 'Screenshot';
  document.getElementById('shotModalImg').src = trigger.getAttribute('data-img') || '';
});