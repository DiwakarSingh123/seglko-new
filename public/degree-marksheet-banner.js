(function () {
  if (document.getElementById('seg-deg-root')) return;

  var scriptEl = document.currentScript;
  var defaultInstitution = (scriptEl && scriptEl.getAttribute('data-institution')) || '';
  var apiBase = (scriptEl && scriptEl.getAttribute('data-api-base')) || '';

  if (!defaultInstitution) {
    var path = (window.location.pathname || '').toLowerCase();
    var host = (window.location.hostname || '').toLowerCase();
    if (path.indexOf('/ssitm') !== -1 || host.indexOf('ssitm') !== -1) {
      defaultInstitution = 'SSITM (Shivdan Singh Institute of Technology & Management)';
    } else if (path.indexOf('/sitm') !== -1 || host.indexOf('sitm') !== -1) {
      defaultInstitution = 'SITM (Saroj Institute of Technology & Management)';
    } else {
      defaultInstitution = 'SEGLKO (Saroj Educational Group)';
    }
  }

  var style = document.createElement('style');
  style.textContent = [
    '#seg-deg-banner{background:linear-gradient(90deg,#0f2850 0%,#1041c6 55%,#0f2850 100%);color:#fff;padding:12px 48px 12px 16px;display:flex;align-items:center;justify-content:center;position:fixed;bottom:0;left:0;right:0;z-index:99990;font-family:"DM Sans","Outfit",Arial,sans-serif;border-top:3px solid #ffbe23;box-shadow:0 -4px 20px rgba(0,0,0,0.25);}',
    '#seg-deg-banner-inner{display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:10px;cursor:pointer;text-align:center;}',
    '.seg-deg-badge{background:#ffbe23;color:#0f2850;font-size:11px;font-weight:800;padding:2px 8px;border-radius:999px;letter-spacing:0.5px;}',
    '.seg-deg-text{font-size:14px;line-height:1.35;}',
    '.seg-deg-btn{background:#ffbe23;color:#0f2850;border:none;border-radius:6px;padding:6px 14px;font-size:13px;font-weight:700;cursor:pointer;white-space:nowrap;}',
    '#seg-deg-close-banner{position:absolute;right:12px;top:50%;transform:translateY(-50%);background:transparent;border:none;color:#cbd5e1;font-size:20px;cursor:pointer;line-height:1;padding:4px 8px;}',
    '#seg-deg-pill{position:fixed;bottom:20px;left:20px;z-index:9998;background:linear-gradient(135deg,#0f2850,#1041c6);color:#fff;border:2px solid #ffbe23;border-radius:999px;padding:10px 18px;font-size:13px;font-weight:700;cursor:pointer;box-shadow:0 8px 24px rgba(15,40,80,0.35);font-family:"DM Sans",Arial,sans-serif;display:none;}',
    '#seg-deg-overlay{position:fixed;inset:0;background:rgba(10,20,45,0.72);backdrop-filter:blur(4px);z-index:99999;display:none;align-items:center;justify-content:center;padding:16px;overflow-y:auto;}',
    '#seg-deg-modal{background:#fff;border-radius:14px;width:100%;max-width:640px;max-height:92vh;overflow-y:auto;box-shadow:0 24px 60px rgba(0,0,0,0.32);font-family:"DM Sans","Outfit",Arial,sans-serif;color:#1e293b;}',
    '.seg-deg-mhead{background:linear-gradient(135deg,#0f2850 0%,#1041c6 100%);color:#fff;padding:20px 24px;display:flex;justify-content:space-between;align-items:flex-start;border-radius:14px 14px 0 0;}',
    '.seg-deg-mtitle{margin:0;font-size:20px;font-weight:700;color:#fff;}',
    '.seg-deg-msub{margin:4px 0 0;font-size:13px;color:#dbeafe;}',
    '.seg-deg-mclose{background:rgba(255,255,255,0.15);border:none;color:#fff;font-size:22px;width:32px;height:32px;border-radius:8px;cursor:pointer;line-height:1;}',
    '.seg-deg-form{padding:22px 24px;display:flex;flex-direction:column;gap:14px;}',
    '.seg-deg-grid2{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px;}',
    '.seg-deg-grid3{display:grid;grid-template-columns:repeat(auto-fit,minmax(155px,1fr));gap:12px;}',
    '.seg-deg-field{display:flex;flex-direction:column;gap:5px;}',
    '.seg-deg-label{font-size:13px;font-weight:600;color:#334155;}',
    '.seg-deg-input{padding:10px 12px;border-radius:8px;border:1px solid #cbd5e1;font-size:14px;color:#0f172a;background:#fff;outline:none;width:100%;box-sizing:border-box;}',
    '.seg-deg-hint{font-size:11.5px;color:#64748b;}',
    '.seg-deg-notice{font-size:12px;color:#b45309;font-weight:600;background:#fef3c7;padding:6px 10px;border-radius:6px;margin-top:2px;}',
    '.seg-deg-err{background:#fef2f2;border:1px solid #fecaca;color:#b91c1c;padding:10px 14px;border-radius:8px;font-size:13px;font-weight:500;display:none;}',
    '.seg-deg-actions{display:flex;justify-content:flex-end;gap:10px;margin-top:6px;}',
    '.seg-deg-cancel{padding:10px 18px;border-radius:8px;border:1px solid #cbd5e1;background:#f8fafc;color:#475569;font-size:14px;font-weight:600;cursor:pointer;}',
    '.seg-deg-submit{padding:10px 22px;border-radius:8px;border:none;background:#1041c6;color:#fff;font-size:14px;font-weight:700;cursor:pointer;}',
    '.seg-deg-success{padding:32px 24px;text-align:center;display:none;}',
    '.seg-deg-sicon{width:56px;height:56px;border-radius:50%;background:#dcfce7;color:#15803d;font-size:28px;font-weight:700;display:flex;align-items:center;justify-content:center;margin:0 auto 16px;}'
  ].join('');
  document.head.appendChild(style);

  var currentYear = new Date().getFullYear();
  var yearOptions = '<option value="">Select Year</option>';
  for (var y = currentYear; y >= 1998; y--) {
    yearOptions += '<option value="' + y + '">' + y + '</option>';
  }

  var courses = ['B.Tech', 'M.Tech', 'MBA', 'MCA', 'BBA', 'BCA', 'B.Pharm', 'D.Pharm', 'M.Pharm', 'Polytechnic / Diploma', 'LLB', 'BA LLB', 'Other'];
  var courseOptions = '<option value="">Select Course</option>' + courses.map(function (c) {
    return '<option value="' + c + '">' + c + '</option>';
  }).join('');

  var institutions = [
    'SEGLKO (Saroj Educational Group)',
    'SITM (Saroj Institute of Technology & Management)',
    'SSITM (Shivdan Singh Institute of Technology & Management)',
    'SCEP (Saroj College of Engineering & Polytechnic)',
    'SCP (Saroj College of Pharmacy)',
    'SCL (Saroj College of Law)',
    'LIP (Lucknow Institute of Pharmacy)'
  ];
  var instOptions = institutions.map(function (inst) {
    var sel = inst === defaultInstitution ? ' selected' : '';
    return '<option value="' + inst + '"' + sel + '>' + inst + '</option>';
  }).join('');

  var root = document.createElement('div');
  root.id = 'seg-deg-root';
  root.innerHTML = [
    '<div id="seg-deg-banner">',
    '  <div id="seg-deg-banner-inner">',
    '    <span class="seg-deg-badge">NEW</span>',
    '    <span class="seg-deg-text">🎓 <strong>Degree &amp; Marksheet Portal:</strong> Apply online for your Degree Certificate &amp; Marksheet doorstep delivery</span>',
    '    <button type="button" class="seg-deg-btn" id="seg-deg-open-btn">Apply Now →</button>',
    '  </div>',
    '  <button type="button" id="seg-deg-close-banner" aria-label="Close banner">×</button>',
    '</div>',
    '<button type="button" id="seg-deg-pill">🎓 Apply for Degree &amp; Marksheet</button>',
    '<div id="seg-deg-overlay">',
    '  <div id="seg-deg-modal">',
    '    <div class="seg-deg-mhead">',
    '      <div>',
    '        <h2 class="seg-deg-mtitle">Apply for Degree &amp; Marksheet</h2>',
    '        <p class="seg-deg-msub">Fill in your academic &amp; Aadhar details for cross-verification and doorstep delivery</p>',
    '      </div>',
    '      <button type="button" class="seg-deg-mclose" id="seg-deg-mclose" aria-label="Close">×</button>',
    '    </div>',
    '    <div class="seg-deg-success" id="seg-deg-success">',
    '      <div class="seg-deg-sicon">✓</div>',
    '      <h3 style="margin:0 0 10px;font-size:20px;color:#0f172a;">Request Submitted Successfully!</h3>',
    '      <p id="seg-deg-smsg" style="margin:0 0 22px;font-size:14px;color:#475569;line-height:1.6;"></p>',
    '      <button type="button" class="seg-deg-submit" id="seg-deg-done-btn">Done</button>',
    '    </div>',
    '    <form class="seg-deg-form" id="seg-deg-form">',
    '      <div class="seg-deg-err" id="seg-deg-err"></div>',
    '      <div class="seg-deg-grid2">',
    '        <div class="seg-deg-field"><label class="seg-deg-label">Full Name *</label><input type="text" id="seg-deg-name" class="seg-deg-input" required placeholder="As per college records" /></div>',
    '        <div class="seg-deg-field"><label class="seg-deg-label">Valid Aadhar Card Number *</label><input type="text" inputmode="numeric" id="seg-deg-aadhar" class="seg-deg-input" required placeholder="XXXX XXXX XXXX (12 digits)" /><span class="seg-deg-hint">Used to cross-verify your identity</span></div>',
    '      </div>',
    '      <div class="seg-deg-grid2">',
    '        <div class="seg-deg-field"><label class="seg-deg-label">Institution *</label><select id="seg-deg-inst" class="seg-deg-input" required>' + instOptions + '</select></div>',
    '        <div class="seg-deg-field"><label class="seg-deg-label">Document Required *</label><select id="seg-deg-doc" class="seg-deg-input" required><option value="Both Degree & Marksheet">Both Degree &amp; Marksheet</option><option value="Degree Certificate Only">Degree Certificate Only</option><option value="Marksheet Only">Marksheet Only</option></select></div>',
    '      </div>',
    '      <div class="seg-deg-grid3">',
    '        <div class="seg-deg-field"><label class="seg-deg-label">Admission Year *</label><select id="seg-deg-year" class="seg-deg-input" required>' + yearOptions + '</select></div>',
    '        <div class="seg-deg-field"><label class="seg-deg-label">Course *</label><select id="seg-deg-course" class="seg-deg-input" required>' + courseOptions + '</select></div>',
    '        <div class="seg-deg-field"><label class="seg-deg-label">Branch / Stream *</label><input type="text" id="seg-deg-branch" class="seg-deg-input" required placeholder="e.g. CSE, ME, Finance" /></div>',
    '      </div>',
    '      <div class="seg-deg-grid2">',
    '        <div class="seg-deg-field"><label class="seg-deg-label">Mobile Number *</label><input type="tel" id="seg-deg-phone" class="seg-deg-input" required placeholder="10-digit mobile number" /></div>',
    '        <div class="seg-deg-field"><label class="seg-deg-label">Email Address</label><input type="email" id="seg-deg-email" class="seg-deg-input" placeholder="you@example.com" /></div>',
    '      </div>',
    '      <div class="seg-deg-field">',
    '        <label class="seg-deg-label">Complete Delivery Address *</label>',
    '        <textarea id="seg-deg-addr" class="seg-deg-input" rows="3" required placeholder="House/Flat No., Street, Landmark, City, State, PIN Code" style="resize:vertical;min-height:72px;"></textarea>',
    '        <span class="seg-deg-notice">⚠️ Your degree/marksheet will be delivered strictly to this address only.</span>',
    '      </div>',
    '      <div class="seg-deg-actions">',
    '        <button type="button" class="seg-deg-cancel" id="seg-deg-cancel-btn">Cancel</button>',
    '        <button type="submit" class="seg-deg-submit" id="seg-deg-submit-btn">Submit Application</button>',
    '      </div>',
    '    </form>',
    '  </div>',
    '</div>'
  ].join('');

  function mount() {
    if (!document.body) return;
    document.body.insertBefore(root, document.body.firstChild);

    var banner = document.getElementById('seg-deg-banner');
    var pill = document.getElementById('seg-deg-pill');
    var overlay = document.getElementById('seg-deg-overlay');
    var formEl = document.getElementById('seg-deg-form');
    var errEl = document.getElementById('seg-deg-err');
    var successEl = document.getElementById('seg-deg-success');
    var smsgEl = document.getElementById('seg-deg-smsg');
    var aadharInput = document.getElementById('seg-deg-aadhar');
    var submitBtn = document.getElementById('seg-deg-submit-btn');

    function openModal() {
      overlay.style.display = 'flex';
    }
    function closeModal() {
      overlay.style.display = 'none';
      errEl.style.display = 'none';
      successEl.style.display = 'none';
      formEl.style.display = 'flex';
      formEl.reset();
    }

    document.getElementById('seg-deg-banner-inner').addEventListener('click', openModal);
    document.getElementById('seg-deg-open-btn').addEventListener('click', function (e) {
      e.stopPropagation();
      openModal();
    });
    document.getElementById('seg-deg-close-banner').addEventListener('click', function () {
      banner.style.display = 'none';
      pill.style.display = 'block';
    });
    pill.addEventListener('click', openModal);
    document.getElementById('seg-deg-mclose').addEventListener('click', closeModal);
    document.getElementById('seg-deg-cancel-btn').addEventListener('click', closeModal);
    document.getElementById('seg-deg-done-btn').addEventListener('click', closeModal);
    overlay.addEventListener('click', function (e) {
      if (e.target === overlay) closeModal();
    });

    aadharInput.addEventListener('input', function (e) {
      var digits = e.target.value.replace(/\D/g, '').slice(0, 12);
      e.target.value = digits.replace(/(\d{4})(?=\d)/g, '$1 ');
    });

    formEl.addEventListener('submit', function (e) {
      e.preventDefault();
      errEl.style.display = 'none';

      var cleanAadhar = aadharInput.value.replace(/\D/g, '');
      if (!/^[2-9]\d{11}$/.test(cleanAadhar) || /^(\d)\1{11}$/.test(cleanAadhar)) {
        errEl.textContent = 'Please enter a valid 12-digit Aadhar Card Number (cannot start with 0 or 1).';
        errEl.style.display = 'block';
        return;
      }

      submitBtn.disabled = true;
      submitBtn.textContent = 'Submitting...';

      var payload = {
        name: document.getElementById('seg-deg-name').value.trim(),
        aadharNumber: cleanAadhar,
        institution: document.getElementById('seg-deg-inst').value,
        documentType: document.getElementById('seg-deg-doc').value,
        admissionYear: document.getElementById('seg-deg-year').value,
        course: document.getElementById('seg-deg-course').value,
        branch: document.getElementById('seg-deg-branch').value.trim(),
        phone: document.getElementById('seg-deg-phone').value.trim(),
        email: document.getElementById('seg-deg-email').value.trim(),
        address: document.getElementById('seg-deg-addr').value.trim()
      };

      fetch(apiBase + '/api/degree-request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
        .then(function (res) {
          return res.json().then(function (data) {
            if (!res.ok) throw new Error(data.error || 'Submission failed');
            return data;
          });
        })
        .then(function (data) {
          formEl.style.display = 'none';
          smsgEl.innerHTML = 'Your request ID is <strong>' + data.requestId + '</strong>.<br/>Your application has been sent to <strong>ceo@admissionx.info</strong> for Aadhar &amp; academic verification. Your document(s) will be delivered only to the delivery address you provided.';
          successEl.style.display = 'block';
        })
        .catch(function (err) {
          errEl.textContent = err.message || 'Something went wrong. Please try again.';
          errEl.style.display = 'block';
        })
        .finally(function () {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Submit Application';
        });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount);
  } else {
    mount();
  }
})();
