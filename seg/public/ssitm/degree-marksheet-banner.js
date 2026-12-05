(function () {
  if (document.getElementById('seg-deg-root')) return;

  var scriptEl = document.currentScript;
  var defaultInstitution = (scriptEl && scriptEl.getAttribute('data-institution')) || '';
  var apiBase = (scriptEl && scriptEl.getAttribute('data-api-base')) || '';

  var path = (window.location.pathname || '').toLowerCase();
  var host = (window.location.hostname || '').toLowerCase();
  var isSsitm = path.indexOf('/ssitm') !== -1 || host.indexOf('ssitm') !== -1 || defaultInstitution.indexOf('SSITM') !== -1;
  var isSitm = !isSsitm && (path.indexOf('/sitm') !== -1 || host.indexOf('sitm') !== -1 || defaultInstitution.indexOf('SITM') !== -1);

  if (!defaultInstitution) {
    if (isSsitm) {
      defaultInstitution = 'SSITM (Shivdan Singh Institute of Technology & Management)';
    } else if (isSitm) {
      defaultInstitution = 'SITM (Saroj Institute of Technology & Management)';
    } else {
      defaultInstitution = 'SEGLKO (Saroj Educational Group)';
    }
  }

  var style = document.createElement('style');
  style.textContent = [
    '.seg-nav-marksheet-btn{background:#1041c6;color:#fff !important;border:none;border-radius:6px;padding:8px 14px;font-size:13px;font-weight:700;cursor:pointer;white-space:nowrap;line-height:1.2;transition:background 0.2s,transform 0.15s;margin-left:8px;display:inline-flex;align-items:center;justify-content:center;}',
    '.seg-nav-marksheet-btn:hover{background:#0b3199;transform:translateY(-1px);}',
    '.seg-nav-marksheet-btn--ssitm{background:#ea580c;}',
    '.seg-nav-marksheet-btn--ssitm:hover{background:#c2410c;}',
    '.seg-nav-marksheet-btn--mobile{width:100%;margin:8px 0 0 0;padding:10px 14px;}',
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

  var openModalFn = null;

  function injectNavbarButton() {
    var navs = document.querySelectorAll('header nav, nav');
    for (var i = 0; i < navs.length; i++) {
      var nav = navs[i];
      if (!nav) continue;

      // Shift SITM navbar to the right side to adjust for the extra button
      if (isSitm) {
        nav.style.marginLeft = 'auto';
        nav.style.justifyContent = 'flex-end';
        var headerRow = nav.parentElement;
        if (headerRow) {
          headerRow.style.maxWidth = '100%';
          headerRow.style.justifyContent = 'space-between';
          headerRow.style.gap = '12px';
        }
      }

      // Find ALL Contact / Contact Us links inside this nav (desktop + mobile)
      var links = nav.querySelectorAll('a');
      for (var j = 0; j < links.length; j++) {
        var link = links[j];
        var href = (link.getAttribute('href') || '').toLowerCase();
        var txt = (link.textContent || '').trim().toLowerCase();
        if (href.indexOf('contact') === -1 && txt !== 'contact' && txt !== 'contact us' && txt !== 'contacts') {
          continue;
        }

        // Walk up to the direct child of nav or UL
        var targetNode = link;
        while (
          targetNode.parentElement &&
          targetNode.parentElement !== nav &&
          targetNode.parentElement.tagName !== 'UL'
        ) {
          targetNode = targetNode.parentElement;
        }

        var container = targetNode.parentElement || nav;
        if (container.querySelector('.seg-nav-marksheet-btn')) continue;

        var btn = document.createElement('button');
        btn.type = 'button';
        btn.textContent = 'Apply for Marksheet';
        btn.className = 'seg-nav-marksheet-btn' + (isSsitm ? ' seg-nav-marksheet-btn--ssitm' : '');
        btn.addEventListener('click', function (e) {
          e.preventDefault();
          e.stopPropagation();
          if (openModalFn) openModalFn();
        });

        var insertItem = btn;
        if (targetNode.tagName === 'LI') {
          var li = document.createElement('li');
          li.className = 'relative';
          li.style.display = 'flex';
          li.style.alignItems = 'center';
          li.appendChild(btn);
          insertItem = li;
        }

        if (targetNode.parentElement) {
          targetNode.parentElement.insertBefore(insertItem, targetNode.nextSibling);
        } else {
          nav.appendChild(insertItem);
        }
      }
    }
  }

  function mount() {
    if (!document.body) return;
    document.body.appendChild(root);

    var overlay = document.getElementById('seg-deg-overlay');
    var formEl = document.getElementById('seg-deg-form');
    var errEl = document.getElementById('seg-deg-err');
    var successEl = document.getElementById('seg-deg-success');
    var smsgEl = document.getElementById('seg-deg-smsg');
    var aadharInput = document.getElementById('seg-deg-aadhar');
    var submitBtn = document.getElementById('seg-deg-submit-btn');

    openModalFn = function () {
      overlay.style.display = 'flex';
    };

    function closeModal() {
      overlay.style.display = 'none';
      errEl.style.display = 'none';
      successEl.style.display = 'none';
      formEl.style.display = 'flex';
      formEl.reset();
    }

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

      function postTo(url) {
        return fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        }).then(function (res) {
          var ct = res.headers.get('content-type') || '';
          if (ct.indexOf('application/json') === -1) {
            throw new Error('NOT_JSON_' + res.status);
          }
          return res.json().then(function (data) {
            if (!res.ok) throw new Error(data.error || 'Submission failed');
            return data;
          });
        });
      }

      var primaryUrl = apiBase ? apiBase + '/api/degree-request' : '/api/degree-request';
      postTo(primaryUrl)
        .catch(function (err) {
          if (!apiBase && err && String(err.message || '').indexOf('NOT_JSON_') === 0) {
            return postTo('https://seglko.org/api/degree-request');
          }
          throw err;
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

    // Inject navbar button immediately and observe React DOM changes (e.g. mobile menu open)
    injectNavbarButton();
    setTimeout(injectNavbarButton, 500);
    setTimeout(injectNavbarButton, 1500);
    if (window.MutationObserver) {
      var obs = new MutationObserver(function () {
        injectNavbarButton();
      });
      obs.observe(document.body, { childList: true, subtree: true });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount);
  } else {
    mount();
  }
})();
