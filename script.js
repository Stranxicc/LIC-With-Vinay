/* =========================================================
   Vinay Kumar - LIC Insurance Advisor Website Script
   Features:
   - Dynamic LIC Plans Catalog with Search & Category Filter
   - PIN-Protected Agent Admin Panel (Add / Edit / Delete Plans)
   - Advisor Profile Management & Photo Upload (localStorage)
   - Interactive Life Stage Guide
   - Life Cover Need Estimator + WhatsApp Integration
   ========================================================= */

const STORAGE_KEYS = {
  PLANS: 'vinay_lic_plans_v1',
  PROFILE: 'vinay_lic_profile_v1',
  PIN: 'vinay_lic_admin_pin_v1'
};

const DEFAULT_PROFILE = {
  name: 'Vinay Kumar',
  phone: '+91 9431658847',
  email: 'vinayvr999@gmail.com',
  agency: 'Muzaffarpur, Bihar (842002)',
  address: 'Mohammad Pur Mobarak, Post - Purushottampur, PS - Maniyari, Dist - Muzaffarpur, Bihar (842002)',
  photo: 'vinay-kumar.jpg'
};

const DEFAULT_PLANS = [
  {
    id: 'plan-1',
    name: 'LIC Jeevan Anand',
    code: 'Plan 915',
    category: 'Endowment',
    age: '18 to 50 Years',
    highlight: 'Maturity Payout + Lifetime Risk Cover',
    desc: 'Double benefit plan jisme policy poori hone par maturity amount milta hai aur uske baad bhi poori zindagi life cover jari rehta hai.'
  },
  {
    id: 'plan-2',
    name: 'LIC Jeevan Umang',
    code: 'Plan 945',
    category: 'Whole Life',
    age: '90 Days to 55 Years',
    highlight: '8% Annual Survival Benefit till Age 100',
    desc: 'Premium paying term ke baad har saal regular guaranteed income aur parivar ke liye 100 saal tak ka life cover.'
  },
  {
    id: 'plan-3',
    name: 'LIC Jeevan Labh',
    code: 'Plan 936',
    category: 'Endowment',
    age: '8 to 59 Years',
    highlight: 'Limited Premium Payment, High Maturity Value',
    desc: 'Kam saal premium bhar kar zyada saal ka cover aur achhe bonus ke saath badi maturity amount paayein.'
  },
  {
    id: 'plan-4',
    name: 'LIC New Tech-Term / Yuva Term',
    code: 'Term Cover',
    category: 'Term Plan',
    age: '18 to 65 Years',
    highlight: 'High Sum Assured at Affordable Premium',
    desc: 'Kam premium mein parivar ke liye bada financial safety net, taaki kisi bhi anhoni mein parivar aatmanirbhar rahe.'
  },
  {
    id: 'plan-5',
    name: 'LIC Amritbaal',
    code: 'Plan 874',
    category: 'Child Plan',
    age: '30 Days to 13 Years',
    highlight: 'Guaranteed Additions for Child Higher Education',
    desc: 'Bachchon ki higher education aur future goals ke liye guaranteed additions ke saath surakshit corpus.'
  },
  {
    id: 'plan-6',
    name: 'LIC Jeevan Tarun',
    code: 'Plan 934',
    category: 'Child Plan',
    age: '90 Days to 12 Years',
    highlight: 'Flexible Survival Benefits from Age 20 to 24',
    desc: 'Bachchon ki college fees aur career planning ke liye flexible annual payout aur maturity benefit.'
  },
  {
    id: 'plan-7',
    name: 'LIC Jeevan Akshay VII',
    code: 'Plan 857',
    category: 'Pension',
    age: '30 to 85 Years',
    highlight: 'Immediate Guaranteed Lifetime Pension',
    desc: 'Ek baar lump-sum investment karein aur turant lifetime guaranteed pension (monthly/quarterly/yearly) shuru karein.'
  },
  {
    id: 'plan-8',
    name: 'LIC Bima Jyoti',
    code: 'Plan 860',
    category: 'Endowment',
    age: '90 Days to 60 Years',
    highlight: 'Guaranteed Addition of Rs. 50 per 1,000 Sum Assured',
    desc: 'Bina market risk ke guaranteed additions aur protection chahne wale parivaron ke liye shandaar bachat plan.'
  }
];

const LIFE_STAGES = {
  young: {
    title: 'Young Professional (20 - 28 Years)',
    desc: 'Kam umr mein LIC shuru karne ka sabse bada fayda hai kam premium aur lambi compounding. Aaj ki chhoti bachat kal bada corpus banati hai.',
    points: [
      'Low premium lock-in for long-term protection',
      'Disciplined monthly savings habit shuru hoti hai',
      'Section 80C ke tahat tax planning ki shuruat'
    ],
    recommended: ['Term Plan', 'Endowment (Jeevan Labh)', 'Whole Life']
  },
  married: {
    title: 'Newly Married (26 - 35 Years)',
    desc: 'Shaadi ke baad financial zimmedariyan badh jati hain. Partner ki suraksha aur future home/family goals ke liye balanced cover zaroori hai.',
    points: [
      'Spouse aur family income protection',
      'Home loan ya liabilities cover karne ke liye Term Plan',
      'Medium-to-long term guaranteed savings'
    ],
    recommended: ['Jeevan Anand', 'Term Plan', 'Bima Jyoti']
  },
  family: {
    title: 'Growing Family & Child Future (30 - 45 Years)',
    desc: 'Bachchon ki higher education aur shaadi har mata-pita ka sabse bada sapna hota hai. Sahi Child Plan se bina tension fund taiyaar karein.',
    points: [
      'Dedicated fund for child education & marriage',
      'Premium waiver rider option for uninterrupted goal',
      'Protection + Wealth creation combo'
    ],
    recommended: ['Amritbaal', 'Jeevan Tarun', 'Jeevan Umang']
  },
  retire: {
    title: 'Pre-Retirement & Pension (45 - 60 Years)',
    desc: 'Retirement ke baad bhi aatmanirbhar aur sammanjanak zindagi jeene ke liye guaranteed regular pension sabse zaroori hai.',
    points: [
      'Lifetime guaranteed monthly/yearly pension',
      'Safe, zero-volatility returns for golden years',
      'Spouse pension & legacy benefit options'
    ],
    recommended: ['Jeevan Akshay VII', 'Jeevan Umang', 'Pension Plans']
  }
};

// State
let plans = loadData(STORAGE_KEYS.PLANS, DEFAULT_PLANS);
let profile = loadData(STORAGE_KEYS.PROFILE, DEFAULT_PROFILE);
let adminPin = localStorage.getItem(STORAGE_KEYS.PIN) || '1234';
let activeCategory = 'All';
let searchQuery = '';
let isAdminUnlocked = false;
let latestCalcSummary = '';

function loadData(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : structuredClone(fallback);
  } catch {
    return structuredClone(fallback);
  }
}

function saveData(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function getWhatsAppDigits(phoneStr) {
  const digits = (phoneStr || '919431658847').replace(/\D/g, '');
  if (digits.length === 10) return '91' + digits;
  return digits;
}

function buildWhatsAppUrl(message) {
  const digits = getWhatsAppDigits(profile.phone);
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

// Apply Profile Details Across the Page
function applyProfileToUI() {
  const telHref = `tel:${profile.phone.replace(/\s+/g, '')}`;
  const mailHref = `mailto:${profile.email}`;

  document.getElementById('topbar-phone').textContent = profile.phone;
  document.getElementById('topbar-phone').href = telHref;
  document.getElementById('topbar-email').textContent = profile.email;
  document.getElementById('topbar-email').href = mailHref;

  document.getElementById('nav-advisor-name').textContent = profile.name;
  document.getElementById('hero-advisor-name').textContent = profile.name;
  document.getElementById('hero-advisor-city').textContent = profile.agency;
  document.getElementById('hero-call-link').href = telHref;
  document.getElementById('hero-email-link').href = mailHref;

  document.getElementById('contact-advisor-name').textContent = profile.name;
  document.getElementById('contact-agency-code').textContent = profile.agency;
  document.getElementById('contact-phone').textContent = profile.phone;
  document.getElementById('contact-phone').href = telHref;
  document.getElementById('contact-email').textContent = profile.email;
  document.getElementById('contact-email').href = mailHref;
  document.getElementById('contact-address').textContent = profile.address;
  document.getElementById('contact-call-btn').href = telHref;
  document.getElementById('footer-advisor-name').textContent = profile.name;

  const photoSrc = profile.photo || 'vinay-kumar.jpg';
  document.getElementById('hero-advisor-photo').src = photoSrc;
  document.getElementById('contact-advisor-photo').src = photoSrc;

  const defaultWaMsg = `Namaste ${profile.name} ji, mujhe LIC insurance plans ke baare mein jaankari chahiye.`;
  const waUrl = buildWhatsAppUrl(defaultWaMsg);
  document.getElementById('hero-whatsapp-btn').href = waUrl;
  document.getElementById('contact-wa-direct').href = waUrl;
  document.getElementById('floating-wa-btn').href = waUrl;

  // Populate Admin Profile Form
  document.getElementById('prof-name').value = profile.name;
  document.getElementById('prof-phone').value = profile.phone;
  document.getElementById('prof-email').value = profile.email;
  document.getElementById('prof-agency').value = profile.agency;
  document.getElementById('prof-address').value = profile.address;
}

// Render Life Stage Panel
function renderLifeStage(stageKey) {
  const data = LIFE_STAGES[stageKey];
  const panel = document.getElementById('stage-panel');
  const waLink = buildWhatsAppUrl(`Namaste ${profile.name} ji, main "${data.title}" category mein aata/aati hoon. Kripya mere liye best LIC plan suggest karein.`);

  panel.innerHTML = `
    <div>
      <h3>${data.title}</h3>
      <p>${data.desc}</p>
      <ul class="stage-points">
        ${data.points.map(pt => `<li>&#10004; ${pt}</li>`).join('')}
      </ul>
    </div>
    <div class="stage-reco-box">
      <h4>Recommended Plan Categories</h4>
      <div class="stage-reco-tags">
        ${data.recommended.map(tag => `<span>${tag}</span>`).join('')}
      </div>
      <a href="${waLink}" target="_blank" rel="noopener" class="btn btn-gold btn-full">
        Ask ${profile.name} Ji on WhatsApp
      </a>
    </div>
  `;
}

// Render Plans Catalog
function renderPlans() {
  const grid = document.getElementById('plans-grid');
  const q = searchQuery.trim().toLowerCase();

  const filtered = plans.filter(plan => {
    const matchesCat = activeCategory === 'All' || plan.category === activeCategory;
    const matchesSearch = !q ||
      plan.name.toLowerCase().includes(q) ||
      (plan.code || '').toLowerCase().includes(q) ||
      plan.category.toLowerCase().includes(q) ||
      plan.highlight.toLowerCase().includes(q) ||
      plan.desc.toLowerCase().includes(q);
    return matchesCat && matchesSearch;
  });

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div style="grid-column: 1 / -1; text-align:center; padding: 36px; background:#f8fafc; border-radius:12px; border:1px dashed #cbd5e1;">
        <p style="color:#475569; margin-bottom:10px;">Koi plan match nahi hua. Kripya filter change karein ya naya search try karein.</p>
      </div>
    `;
    return;
  }

  grid.innerHTML = filtered.map(plan => {
    const msg = `Namaste ${profile.name} ji, mujhe "${plan.name}" (${plan.code || plan.category}) ke baare mein details aur quotation chahiye.`;
    const waHref = buildWhatsAppUrl(msg);
    return `
      <article class="plan-card">
        <div>
          <div class="plan-meta">
            <span class="plan-cat-badge">${escapeHtml(plan.category)}</span>
            <span class="plan-code">${escapeHtml(plan.code || 'LIC Plan')}</span>
          </div>
          <h3>${escapeHtml(plan.name)}</h3>
          <div class="plan-highlight">&#9733; ${escapeHtml(plan.highlight)}</div>
          <p class="plan-desc">${escapeHtml(plan.desc)}</p>
          ${plan.age ? `<p class="plan-age-line"><strong>Entry Age:</strong> ${escapeHtml(plan.age)}</p>` : ''}
        </div>
        <a href="${waHref}" target="_blank" rel="noopener" class="btn btn-whatsapp btn-full">
          Enquire on WhatsApp
        </a>
      </article>
    `;
  }).join('');
}

// Render Admin Plans List
function renderAdminPlansList() {
  const listEl = document.getElementById('admin-plans-list');
  document.getElementById('admin-plan-count').textContent = plans.length;

  listEl.innerHTML = plans.map(plan => `
    <div class="admin-plan-item">
      <div>
        <strong>${escapeHtml(plan.name)} <small>(${escapeHtml(plan.code || plan.category)})</small></strong>
        <small>${escapeHtml(plan.category)} &bull; ${escapeHtml(plan.highlight)}</small>
      </div>
      <div class="admin-item-btns">
        <button type="button" class="btn btn-outline-dark btn-sm" onclick="editPlan('${plan.id}')">Edit</button>
        <button type="button" class="btn btn-danger-outline btn-sm" onclick="deletePlan('${plan.id}')">Delete</button>
      </div>
    </div>
  `).join('');
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Life Cover Calculator
function calculateCover() {
  const income = Number(document.getElementById('calc-income').value) || 0;
  const age = Number(document.getElementById('calc-age').value) || 30;
  const dependents = Number(document.getElementById('calc-dependents').value) || 0;
  const loans = Number(document.getElementById('calc-loans').value) || 0;
  const existing = Number(document.getElementById('calc-existing').value) || 0;

  let multiplier = 12;
  if (age < 30) multiplier = 15;
  else if (age > 45) multiplier = 10;
  if (dependents >= 4) multiplier += 2;

  const grossNeed = income * multiplier + loans;
  const netCover = Math.max(500000, grossNeed - existing);
  const formatted = new Intl.NumberFormat('en-IN').format(netCover);

  document.getElementById('calc-result-amount').textContent = `₹ ${formatted}`;
  document.getElementById('calc-result-breakdown').textContent =
    `Based on ${multiplier}x annual income + liabilities minus existing cover. Yeh ek estimated range hai; exact plan ke liye ${profile.name} ji se free consultation lein.`;

  latestCalcSummary = `Namaste ${profile.name} ji, maine website par Life Cover Calculator use kiya:\n- Annual Income: ₹${new Intl.NumberFormat('en-IN').format(income)}\n- Age: ${age} yrs\n- Dependents: ${dependents}\n- Existing Loans: ₹${new Intl.NumberFormat('en-IN').format(loans)}\n- Estimated Cover Needed: ₹${formatted}\nKripya mujhe suitable LIC plan suggest karein.`;
}

// Admin Modal Controls
function openAdminModal() {
  const modal = document.getElementById('admin-modal');
  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
  if (isAdminUnlocked) {
    showAdminDashboard();
  } else {
    document.getElementById('admin-login-view').classList.remove('hidden');
    document.getElementById('admin-dashboard-view').classList.add('hidden');
    document.getElementById('admin-pin-input').value = '';
    document.getElementById('pin-error').textContent = '';
    setTimeout(() => document.getElementById('admin-pin-input').focus(), 100);
  }
}

function closeAdminModal() {
  const modal = document.getElementById('admin-modal');
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
}

function showAdminDashboard() {
  document.getElementById('admin-login-view').classList.add('hidden');
  document.getElementById('admin-dashboard-view').classList.remove('hidden');
  renderAdminPlansList();
}

// Global Edit / Delete Handlers for Admin Plan Items
window.editPlan = function(id) {
  const target = plans.find(p => p.id === id);
  if (!target) return;
  document.getElementById('edit-plan-id').value = target.id;
  document.getElementById('plan-name').value = target.name;
  document.getElementById('plan-number').value = target.code || '';
  document.getElementById('plan-category').value = target.category;
  document.getElementById('plan-age').value = target.age || '';
  document.getElementById('plan-highlight').value = target.highlight;
  document.getElementById('plan-desc').value = target.desc;
  document.getElementById('plan-form-title').textContent = 'Edit LIC Plan';
  document.getElementById('save-plan-btn').textContent = 'Update Plan';
  document.getElementById('cancel-edit-btn').classList.remove('hidden');
  document.getElementById('plan-name').focus();
};

window.deletePlan = function(id) {
  if (!confirm('Kya aap is LIC plan ko delete karna chahte hain?')) return;
  plans = plans.filter(p => p.id !== id);
  saveData(STORAGE_KEYS.PLANS, plans);
  renderPlans();
  renderAdminPlansList();
};

function resetPlanForm() {
  document.getElementById('add-plan-form').reset();
  document.getElementById('edit-plan-id').value = '';
  document.getElementById('plan-form-title').textContent = 'Add New LIC Plan';
  document.getElementById('save-plan-btn').textContent = 'Save Plan';
  document.getElementById('cancel-edit-btn').classList.add('hidden');
}

// Event Listeners Setup
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('year').textContent = new Date().getFullYear();

  applyProfileToUI();
  renderLifeStage('young');
  renderPlans();
  calculateCover();

  // Mobile Menu
  const hamburger = document.getElementById('hamburger-btn');
  const navLinks = document.getElementById('nav-links');
  hamburger.addEventListener('click', () => navLinks.classList.toggle('open'));
  navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => navLinks.classList.remove('open')));

  // Life Stage Tabs
  document.querySelectorAll('.stage-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.stage-tab').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderLifeStage(btn.dataset.stage);
    });
  });

  // Plan Search & Category Filters
  document.getElementById('plan-search').addEventListener('input', (e) => {
    searchQuery = e.target.value;
    renderPlans();
  });

  document.querySelectorAll('#category-filters .pill').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#category-filters .pill').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeCategory = btn.dataset.category;
      renderPlans();
    });
  });

  // Calculator
  document.getElementById('cover-calc-form').addEventListener('submit', (e) => {
    e.preventDefault();
    calculateCover();
  });

  document.getElementById('calc-whatsapp-btn').addEventListener('click', () => {
    window.open(buildWhatsAppUrl(latestCalcSummary), '_blank', 'noopener');
  });

  // Consultation Form -> WhatsApp
  document.getElementById('consultation-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('lead-name').value.trim();
    const phone = document.getElementById('lead-phone').value.trim();
    const age = document.getElementById('lead-age').value.trim();
    const goal = document.getElementById('lead-goal').value;
    const msg = document.getElementById('lead-message').value.trim();

    const fullMsg = `Namaste ${profile.name} ji, Free LIC Consultation Request:\n- Name: ${name}\n- Mobile: ${phone}${age ? `\n- Age: ${age}` : ''}\n- Purpose: ${goal}${msg ? `\n- Message: ${msg}` : ''}`;
    window.open(buildWhatsAppUrl(fullMsg), '_blank', 'noopener');
    e.target.reset();
  });

  // Admin Modal Open/Close
  document.getElementById('open-admin-btn').addEventListener('click', openAdminModal);
  document.getElementById('quick-add-plan-btn').addEventListener('click', openAdminModal);
  document.getElementById('close-admin-btn').addEventListener('click', closeAdminModal);
  document.getElementById('admin-modal').addEventListener('click', (e) => {
    if (e.target.id === 'admin-modal') closeAdminModal();
  });

  // Admin PIN Unlock
  document.getElementById('admin-pin-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const entered = document.getElementById('admin-pin-input').value.trim();
    if (entered === adminPin) {
      isAdminUnlocked = true;
      showAdminDashboard();
    } else {
      document.getElementById('pin-error').textContent = 'Galat PIN! Default PIN 1234 try karein.';
    }
  });

  // Admin Tabs Switching
  document.querySelectorAll('.admin-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.admin-tab').forEach(t => t.classList.remove('active'));
      document.querySelectorAll('.admin-tab-content').forEach(c => c.classList.remove('active'));
      tab.classList.add('active');
      document.getElementById(tab.dataset.adminTab).classList.add('active');
    });
  });

  // Add / Update Plan Form
  document.getElementById('add-plan-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const editId = document.getElementById('edit-plan-id').value;
    const planObj = {
      id: editId || 'plan-' + Date.now(),
      name: document.getElementById('plan-name').value.trim(),
      code: document.getElementById('plan-number').value.trim(),
      category: document.getElementById('plan-category').value,
      age: document.getElementById('plan-age').value.trim(),
      highlight: document.getElementById('plan-highlight').value.trim(),
      desc: document.getElementById('plan-desc').value.trim()
    };

    if (editId) {
      plans = plans.map(p => (p.id === editId ? planObj : p));
    } else {
      plans.unshift(planObj);
    }

    saveData(STORAGE_KEYS.PLANS, plans);
    renderPlans();
    renderAdminPlansList();
    resetPlanForm();
  });

  document.getElementById('cancel-edit-btn').addEventListener('click', resetPlanForm);

  // Profile Update Form
  document.getElementById('profile-form').addEventListener('submit', (e) => {
    e.preventDefault();
    profile.name = document.getElementById('prof-name').value.trim();
    profile.phone = document.getElementById('prof-phone').value.trim();
    profile.email = document.getElementById('prof-email').value.trim();
    profile.agency = document.getElementById('prof-agency').value.trim();
    profile.address = document.getElementById('prof-address').value.trim();

    const fileInput = document.getElementById('prof-photo-upload');
    const finishSave = () => {
      saveData(STORAGE_KEYS.PROFILE, profile);
      applyProfileToUI();
      renderPlans();
      const msg = document.getElementById('profile-saved-msg');
      msg.textContent = 'Profile updated!';
      setTimeout(() => (msg.textContent = ''), 3000);
    };

    if (fileInput.files && fileInput.files[0]) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        profile.photo = ev.target.result;
        finishSave();
      };
      reader.readAsDataURL(fileInput.files[0]);
    } else {
      finishSave();
    }
  });

  // Change PIN
  document.getElementById('change-pin-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const newPin = document.getElementById('new-pin-input').value.trim();
    if (newPin.length >= 4) {
      adminPin = newPin;
      localStorage.setItem(STORAGE_KEYS.PIN, adminPin);
      document.getElementById('new-pin-input').value = '';
      const msg = document.getElementById('pin-saved-msg');
      msg.textContent = 'Admin PIN updated!';
      setTimeout(() => (msg.textContent = ''), 3000);
    }
  });

  // Export Backup JSON
  document.getElementById('export-data-btn').addEventListener('click', () => {
    const payload = { profile, plans };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'vinay-kumar-lic-backup.json';
    a.click();
    URL.revokeObjectURL(url);
  });

  // Import Backup JSON
  document.getElementById('import-data-input').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const imported = JSON.parse(ev.target.result);
        if (Array.isArray(imported.plans)) {
          plans = imported.plans;
          saveData(STORAGE_KEYS.PLANS, plans);
        }
        if (imported.profile) {
          profile = { ...DEFAULT_PROFILE, ...imported.profile };
          saveData(STORAGE_KEYS.PROFILE, profile);
        }
        applyProfileToUI();
        renderPlans();
        renderAdminPlansList();
        alert('Backup successfully restored!');
      } catch {
        alert('Invalid backup file.');
      }
    };
    reader.readAsText(file);
  });

  // Reset to Default
  document.getElementById('reset-defaults-btn').addEventListener('click', () => {
    if (!confirm('Kya aap saare plans aur profile details ko default par reset karna chahte hain?')) return;
    plans = structuredClone(DEFAULT_PLANS);
    profile = structuredClone(DEFAULT_PROFILE);
    saveData(STORAGE_KEYS.PLANS, plans);
    saveData(STORAGE_KEYS.PROFILE, profile);
    applyProfileToUI();
    renderPlans();
    renderAdminPlansList();
    alert('Default data restore ho gaya hai.');
  });
});
