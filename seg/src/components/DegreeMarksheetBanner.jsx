import { useEffect, useState } from 'react';
import { api } from '../api';

const CURRENT_YEAR = new Date().getFullYear();
const ADMISSION_YEARS = Array.from({ length: CURRENT_YEAR - 1997 }, (_, i) => String(CURRENT_YEAR - i));

const COURSES = [
  'B.Tech',
  'M.Tech',
  'MBA',
  'MCA',
  'BBA',
  'BCA',
  'B.Pharm',
  'D.Pharm',
  'M.Pharm',
  'Polytechnic / Diploma',
  'LLB',
  'BA LLB',
  'Other',
];

const INSTITUTIONS = [
  'SEGLKO (Saroj Educational Group)',
  'SITM (Saroj Institute of Technology & Management)',
  'SSITM (Shivdan Singh Institute of Technology & Management)',
  'SCEP (Saroj College of Engineering & Polytechnic)',
  'SCP (Saroj College of Pharmacy)',
  'SCL (Saroj College of Law)',
  'LIP (Lucknow Institute of Pharmacy)',
];

function validateAadhar(raw) {
  const cleaned = String(raw || '').replace(/[\s-]/g, '');
  if (!/^[2-9]\d{11}$/.test(cleaned)) return false;
  if (/^(\d)\1{11}$/.test(cleaned)) return false;
  return true;
}

function isNpfPopupVisible() {
  const selectors = [
    'iframe[src*="nopaperforms"]',
    '.npfWidget-popup',
    '.npfWidgetModal',
    '[id*="npfWidget"][class*="modal"]',
    '[class*="npf"][class*="modal"]',
    '.modal.in',
    '.modal.show',
  ];
  for (const sel of selectors) {
    const nodes = document.querySelectorAll(sel);
    for (const el of nodes) {
      const style = window.getComputedStyle(el);
      const rect = el.getBoundingClientRect();
      if (style.display !== 'none' && style.visibility !== 'hidden' && rect.width > 50 && rect.height > 50) {
        return true;
      }
    }
  }
  return false;
}

export default function DegreeMarksheetBanner({ defaultInstitution = 'SEGLKO (Saroj Educational Group)' }) {
  const [popupVisible, setPopupVisible] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successData, setSuccessData] = useState(null);

  const [form, setForm] = useState({
    institution: defaultInstitution,
    documentType: 'Both Degree & Marksheet',
    name: '',
    admissionYear: '',
    course: '',
    branch: '',
    aadharNumber: '',
    phone: '',
    email: '',
    address: '',
  });

  useEffect(() => {
    let npfWasVisible = false;
    let shown = false;

    const showPopup = () => {
      if (shown) return;
      shown = true;
      setPopupVisible(true);
    };

    const interval = setInterval(() => {
      const visibleNow = isNpfPopupVisible();
      if (visibleNow) {
        npfWasVisible = true;
      } else if (npfWasVisible && !visibleNow) {
        // NoPaperForms popup just closed/disappeared
        clearInterval(interval);
        clearTimeout(fallbackTimer);
        showPopup();
      }
    }, 400);

    // Fallback if NoPaperForms doesn't open (e.g. blocked by adblocker)
    const fallbackTimer = setTimeout(() => {
      if (!npfWasVisible) {
        clearInterval(interval);
        showPopup();
      }
    }, 6000);

    return () => {
      clearInterval(interval);
      clearTimeout(fallbackTimer);
    };
  }, []);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (error) setError('');
  };

  const handleAadharChange = (value) => {
    const digits = value.replace(/\D/g, '').slice(0, 12);
    const formatted = digits.replace(/(\d{4})(?=\d)/g, '$1 ');
    handleChange('aadharNumber', formatted);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const cleanAadhar = form.aadharNumber.replace(/\D/g, '');
    if (!form.name.trim() || !form.address.trim() || !form.admissionYear || !form.course || !form.branch.trim()) {
      setError('Please fill in all required fields.');
      return;
    }

    if (!validateAadhar(cleanAadhar)) {
      setError('Please enter a valid 12-digit Aadhar Card Number (cannot start with 0 or 1).');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(api('/api/degree-request'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          aadharNumber: cleanAadhar,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Submission failed. Please try again.');
      }

      setSuccessData(data);
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const resetAndClose = () => {
    setModalOpen(false);
    setSuccessData(null);
    setError('');
    setForm({
      institution: defaultInstitution,
      documentType: 'Both Degree & Marksheet',
      name: '',
      admissionYear: '',
      course: '',
      branch: '',
      aadharNumber: '',
      phone: '',
      email: '',
      address: '',
    });
  };

  const openApplicationForm = () => {
    setPopupVisible(false);
    setModalOpen(true);
  };

  return (
    <>
      {popupVisible && !modalOpen && (
        <div style={styles.popupOverlay} onClick={() => setPopupVisible(false)}>
          <div style={styles.popupCard} onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              aria-label="Close notification"
              onClick={() => setPopupVisible(false)}
              style={styles.popupClose}
            >
              ×
            </button>
            <div style={styles.popupBadge}>🎓 DEGREE &amp; MARKSHEET PORTAL</div>
            <h3 style={styles.popupTitle}>Apply for Your Degree &amp; Marksheet</h3>
            <p style={styles.popupDesc}>
              Students &amp; Alumni can now apply online for their Degree Certificate and Marksheet delivery. Keep your <strong>Aadhar Card</strong> and <strong>Admission details</strong> ready for verification.
            </p>
            <div style={styles.popupActions}>
              <button type="button" onClick={openApplicationForm} style={styles.popupApplyBtn}>
                Apply Now →
              </button>
              <button type="button" onClick={() => setPopupVisible(false)} style={styles.popupLaterBtn}>
                Later
              </button>
            </div>
          </div>
        </div>
      )}

      {modalOpen && (
        <div style={styles.overlay} onClick={resetAndClose}>
          <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
            <div style={styles.modalHeader}>
              <div>
                <h2 style={styles.modalTitle}>Apply for Degree &amp; Marksheet</h2>
                <p style={styles.modalSubtitle}>
                  Fill in your academic &amp; Aadhar details for cross-verification and doorstep delivery
                </p>
              </div>
              <button type="button" onClick={resetAndClose} style={styles.modalClose} aria-label="Close">
                ×
              </button>
            </div>

            {successData ? (
              <div style={styles.successBox}>
                <div style={styles.successIcon}>✓</div>
                <h3 style={styles.successTitle}>Request Submitted Successfully!</h3>
                <p style={styles.successDesc}>
                  Your request ID is <strong>{successData.requestId}</strong>.
                  <br />
                  Your application has been sent to <strong>ceo@admissionx.info</strong> for Aadhar &amp; academic verification. Your document(s) will be delivered only to the delivery address you provided.
                </p>
                <button type="button" onClick={resetAndClose} style={styles.submitBtn}>
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} style={styles.form}>
                {error && <div style={styles.errorBox}>{error}</div>}

                <div style={styles.grid2}>
                  <div style={styles.field}>
                    <label style={styles.label}>Full Name *</label>
                    <input
                      type="text"
                      required
                      placeholder="As per college records"
                      value={form.name}
                      onChange={(e) => handleChange('name', e.target.value)}
                      style={styles.input}
                    />
                  </div>

                  <div style={styles.field}>
                    <label style={styles.label}>Valid Aadhar Card Number *</label>
                    <input
                      type="text"
                      inputMode="numeric"
                      required
                      placeholder="XXXX XXXX XXXX (12 digits)"
                      value={form.aadharNumber}
                      onChange={(e) => handleAadharChange(e.target.value)}
                      style={styles.input}
                    />
                    <span style={styles.hint}>Used to cross-verify your identity</span>
                  </div>
                </div>

                <div style={styles.grid2}>
                  <div style={styles.field}>
                    <label style={styles.label}>Institution *</label>
                    <select
                      required
                      value={form.institution}
                      onChange={(e) => handleChange('institution', e.target.value)}
                      style={styles.input}
                    >
                      {INSTITUTIONS.map((inst) => (
                        <option key={inst} value={inst}>{inst}</option>
                      ))}
                    </select>
                  </div>

                  <div style={styles.field}>
                    <label style={styles.label}>Document Required *</label>
                    <select
                      required
                      value={form.documentType}
                      onChange={(e) => handleChange('documentType', e.target.value)}
                      style={styles.input}
                    >
                      <option value="Both Degree & Marksheet">Both Degree &amp; Marksheet</option>
                      <option value="Degree Certificate Only">Degree Certificate Only</option>
                      <option value="Marksheet Only">Marksheet Only</option>
                    </select>
                  </div>
                </div>

                <div style={styles.grid3}>
                  <div style={styles.field}>
                    <label style={styles.label}>Admission Year *</label>
                    <select
                      required
                      value={form.admissionYear}
                      onChange={(e) => handleChange('admissionYear', e.target.value)}
                      style={styles.input}
                    >
                      <option value="">Select Year</option>
                      {ADMISSION_YEARS.map((yr) => (
                        <option key={yr} value={yr}>{yr}</option>
                      ))}
                    </select>
                  </div>

                  <div style={styles.field}>
                    <label style={styles.label}>Course *</label>
                    <select
                      required
                      value={form.course}
                      onChange={(e) => handleChange('course', e.target.value)}
                      style={styles.input}
                    >
                      <option value="">Select Course</option>
                      {COURSES.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>

                  <div style={styles.field}>
                    <label style={styles.label}>Branch / Stream *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. CSE, ME, Finance"
                      value={form.branch}
                      onChange={(e) => handleChange('branch', e.target.value)}
                      style={styles.input}
                    />
                  </div>
                </div>

                <div style={styles.grid2}>
                  <div style={styles.field}>
                    <label style={styles.label}>Mobile Number *</label>
                    <input
                      type="tel"
                      required
                      placeholder="10-digit mobile number"
                      value={form.phone}
                      onChange={(e) => handleChange('phone', e.target.value)}
                      style={styles.input}
                    />
                  </div>

                  <div style={styles.field}>
                    <label style={styles.label}>Email Address</label>
                    <input
                      type="email"
                      placeholder="you@example.com"
                      value={form.email}
                      onChange={(e) => handleChange('email', e.target.value)}
                      style={styles.input}
                    />
                  </div>
                </div>

                <div style={styles.field}>
                  <label style={styles.label}>Complete Delivery Address *</label>
                  <textarea
                    required
                    rows={3}
                    placeholder="House/Flat No., Street, Landmark, City, State, PIN Code"
                    value={form.address}
                    onChange={(e) => handleChange('address', e.target.value)}
                    style={{ ...styles.input, resize: 'vertical', minHeight: '72px' }}
                  />
                  <span style={styles.addressNotice}>
                    ⚠️ Your degree/marksheet will be delivered strictly to this address only.
                  </span>
                </div>

                <div style={styles.actions}>
                  <button type="button" onClick={resetAndClose} style={styles.cancelBtn}>
                    Cancel
                  </button>
                  <button type="submit" disabled={submitting} style={styles.submitBtn}>
                    {submitting ? 'Submitting...' : 'Submit Application'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}

const styles = {
  popupOverlay: {
    position: 'fixed',
    inset: 0,
    backgroundColor: 'rgba(10, 20, 45, 0.55)',
    backdropFilter: 'blur(3px)',
    zIndex: 99995,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '16px',
    fontFamily: "'DM Sans', 'Outfit', Arial, sans-serif",
  },
  popupCard: {
    position: 'relative',
    background: 'linear-gradient(145deg, #0f2850 0%, #1041c6 100%)',
    color: '#ffffff',
    borderRadius: '16px',
    padding: '28px 26px 24px',
    maxWidth: '460px',
    width: '100%',
    border: '2px solid #ffbe23',
    boxShadow: '0 24px 60px rgba(0, 0, 0, 0.4)',
    textAlign: 'center',
  },
  popupClose: {
    position: 'absolute',
    top: '12px',
    right: '12px',
    background: 'rgba(255,255,255,0.15)',
    border: 'none',
    color: '#ffffff',
    fontSize: '20px',
    width: '30px',
    height: '30px',
    borderRadius: '8px',
    cursor: 'pointer',
    lineHeight: 1,
  },
  popupBadge: {
    display: 'inline-block',
    background: '#ffbe23',
    color: '#0f2850',
    fontSize: '11px',
    fontWeight: '800',
    padding: '4px 12px',
    borderRadius: '999px',
    letterSpacing: '0.6px',
    marginBottom: '12px',
  },
  popupTitle: {
    margin: '0 0 10px',
    fontSize: '22px',
    fontWeight: '700',
    color: '#ffffff',
  },
  popupDesc: {
    margin: '0 0 20px',
    fontSize: '14px',
    lineHeight: '1.55',
    color: '#e2e8f0',
  },
  popupActions: {
    display: 'flex',
    gap: '10px',
    justifyContent: 'center',
    flexWrap: 'wrap',
  },
  popupApplyBtn: {
    background: '#ffbe23',
    color: '#0f2850',
    border: 'none',
    borderRadius: '8px',
    padding: '11px 22px',
    fontSize: '14px',
    fontWeight: '800',
    cursor: 'pointer',
  },
  popupLaterBtn: {
    background: 'rgba(255,255,255,0.12)',
    color: '#ffffff',
    border: '1px solid rgba(255,255,255,0.28)',
    borderRadius: '8px',
    padding: '11px 18px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
  },
  overlay: {
    position: 'fixed',
    inset: 0,
    backgroundColor: 'rgba(10, 20, 45, 0.72)',
    backdropFilter: 'blur(4px)',
    zIndex: 99999,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '16px',
    overflowY: 'auto',
  },
  modal: {
    background: '#ffffff',
    borderRadius: '14px',
    width: '100%',
    maxWidth: '640px',
    maxHeight: '92vh',
    overflowY: 'auto',
    boxShadow: '0 24px 60px rgba(0, 0, 0, 0.32)',
    fontFamily: "'DM Sans', 'Outfit', Arial, sans-serif",
    color: '#1e293b',
  },
  modalHeader: {
    background: 'linear-gradient(135deg, #0f2850 0%, #1041c6 100%)',
    color: '#ffffff',
    padding: '20px 24px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    borderRadius: '14px 14px 0 0',
  },
  modalTitle: {
    margin: 0,
    fontSize: '20px',
    fontWeight: '700',
    color: '#ffffff',
  },
  modalSubtitle: {
    margin: '4px 0 0',
    fontSize: '13px',
    color: '#dbeafe',
  },
  modalClose: {
    background: 'rgba(255,255,255,0.15)',
    border: 'none',
    color: '#ffffff',
    fontSize: '22px',
    width: '32px',
    height: '32px',
    borderRadius: '8px',
    cursor: 'pointer',
    lineHeight: 1,
  },
  form: {
    padding: '22px 24px',
    display: 'flex',
    flexDirection: 'column',
    gap: '14px',
  },
  grid2: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
    gap: '14px',
  },
  grid3: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(155px, 1fr))',
    gap: '12px',
  },
  field: {
    display: 'flex',
    flexDirection: 'column',
    gap: '5px',
  },
  label: {
    fontSize: '13px',
    fontWeight: '600',
    color: '#334155',
  },
  input: {
    padding: '10px 12px',
    borderRadius: '8px',
    border: '1px solid #cbd5e1',
    fontSize: '14px',
    color: '#0f172a',
    backgroundColor: '#ffffff',
    outline: 'none',
    width: '100%',
    boxSizing: 'border-box',
  },
  hint: {
    fontSize: '11.5px',
    color: '#64748b',
  },
  addressNotice: {
    fontSize: '12px',
    color: '#b45309',
    fontWeight: '600',
    background: '#fef3c7',
    padding: '6px 10px',
    borderRadius: '6px',
    marginTop: '2px',
  },
  errorBox: {
    background: '#fef2f2',
    border: '1px solid #fecaca',
    color: '#b91c1c',
    padding: '10px 14px',
    borderRadius: '8px',
    fontSize: '13px',
    fontWeight: '500',
  },
  actions: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '10px',
    marginTop: '6px',
  },
  cancelBtn: {
    padding: '10px 18px',
    borderRadius: '8px',
    border: '1px solid #cbd5e1',
    background: '#f8fafc',
    color: '#475569',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
  },
  submitBtn: {
    padding: '10px 22px',
    borderRadius: '8px',
    border: 'none',
    background: '#1041c6',
    color: '#ffffff',
    fontSize: '14px',
    fontWeight: '700',
    cursor: 'pointer',
  },
  successBox: {
    padding: '32px 24px',
    textAlign: 'center',
  },
  successIcon: {
    width: '56px',
    height: '56px',
    borderRadius: '50%',
    background: '#dcfce7',
    color: '#15803d',
    fontSize: '28px',
    fontWeight: '700',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    margin: '0 auto 16px',
  },
  successTitle: {
    margin: '0 0 10px',
    fontSize: '20px',
    color: '#0f172a',
  },
  successDesc: {
    margin: '0 0 22px',
    fontSize: '14px',
    color: '#475569',
    lineHeight: '1.6',
  },
};
