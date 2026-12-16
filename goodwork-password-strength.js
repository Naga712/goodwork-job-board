/*
 * Goodwork password strength manager
 * Add <script src="goodwork-password-strength.js"></script> after the existing
 * account page script. It only enforces strength while creating an account.
 */
(() => {
  const form = document.querySelector('#auth-form');
  const password = document.querySelector('#password');
  const submit = document.querySelector('#submit');
  const signupTab = document.querySelector('#signup-tab');
  const signinTab = document.querySelector('#signin-tab');

  if (!form || !password || !submit || !signupTab || !signinTab) return;

  const styles = document.createElement('style');
  styles.textContent = `
    .password-strength { margin: 10px 0 17px; }
    .password-strength[hidden] { display: none; }
    .strength-heading { display:flex; justify-content:space-between; gap:12px; align-items:center; margin-bottom:8px; font-size:11px; }
    .strength-heading strong { color:#35423a; font-weight:600; }
    .strength-label { color:#737c76; font-weight:700; }
    .strength-track { height:5px; overflow:hidden; border-radius:99px; background:#e8edf5; }
    .strength-fill { height:100%; width:0; border-radius:inherit; background:#d85e5e; transition:width .18s ease,background-color .18s ease; }
    .strength-checks { display:grid; grid-template-columns:1fr 1fr; gap:6px 12px; margin:11px 0 0; padding:0; list-style:none; color:#737c76; font-size:11px; }
    .strength-checks li::before { content:'○'; display:inline-block; width:17px; color:#99a3b2; }
    .strength-checks li[data-met="true"] { color:#26734d; }
    .strength-checks li[data-met="true"]::before { content:'✓'; color:#26734d; font-weight:700; }
    .strength-hint { margin:9px 0 0; color:#737c76; font-size:11px; line-height:1.5; }
    @media(max-width:380px){.strength-checks{grid-template-columns:1fr}}
  `;
  document.head.append(styles);

  const panel = document.createElement('section');
  panel.className = 'password-strength';
  panel.hidden = true;
  panel.setAttribute('aria-label', 'Password strength');
  panel.innerHTML = `
    <div class="strength-heading"><strong>Password strength</strong><span class="strength-label" id="strength-label">Enter a password</span></div>
    <div class="strength-track" role="progressbar" aria-label="Password strength" aria-valuemin="0" aria-valuemax="4" aria-valuenow="0" aria-valuetext="No password entered"><div class="strength-fill" id="strength-fill"></div></div>
    <ul class="strength-checks" aria-label="Password requirements">
      <li data-rule="length">At least 8 characters</li>
      <li data-rule="letter">At least one letter</li>
      <li data-rule="number">At least one number</li>
      <li data-rule="symbol">At least one symbol</li>
    </ul>
    <p class="strength-hint" id="strength-hint">Use at least 8 characters, including a letter, a number, and a symbol.</p>
  `;
  password.closest('.field').append(panel);

  const label = panel.querySelector('#strength-label');
  const fill = panel.querySelector('#strength-fill');
  const progress = panel.querySelector('[role="progressbar"]');
  const hint = panel.querySelector('#strength-hint');
  const rules = Object.fromEntries([...panel.querySelectorAll('[data-rule]')].map(item => [item.dataset.rule, item]));
  const initialMinLength = Number(password.getAttribute('minlength')) || 8;
  let isSignup = signupTab.getAttribute('aria-selected') === 'true';
  let busy = false;

  function assess(value) {
    const requirements = {
      length: [...value].length >= 8,
      letter: /[a-z]/i.test(value),
      number: /[0-9]/.test(value),
      symbol: /[^a-z0-9\s]/i.test(value)
    };
    const score = Object.values(requirements).filter(Boolean).length;
    return { requirements, score };
  }

  function refresh() {
    if (!isSignup) return;
    const value = password.value;
    const { requirements, score } = assess(value);
    for (const [name, passed] of Object.entries(requirements)) rules[name].dataset.met = String(passed);

    const levels = [
      { name: value ? 'Weak' : 'Enter a password', color: '#d85e5e', hint: 'Meet each requirement to create your account.' },
      { name: 'Weak', color: '#d85e5e', hint: 'Add a letter, a number, and a symbol.' },
      { name: 'Fair', color: '#d28a27', hint: 'Add the remaining required character types.' },
      { name: 'Good', color: '#4d8a55', hint: 'One requirement remains.' },
      { name: 'Strong', color: '#26734d', hint: 'All requirements met. Keep this password unique to your account.' }
    ];
    const level = levels[score];
    label.textContent = level.name;
    label.style.color = level.color;
    fill.style.width = `${score * 25}%`;
    fill.style.backgroundColor = level.color;
    progress.setAttribute('aria-valuenow', String(score));
    progress.setAttribute('aria-valuetext', level.name);
    hint.textContent = level.hint;

    const acceptable = Object.values(requirements).every(Boolean);
    submit.disabled = busy || !acceptable;
    submit.setAttribute('aria-disabled', String(submit.disabled));
  }

  function syncMode() {
    isSignup = signupTab.getAttribute('aria-selected') === 'true';
    panel.hidden = !isSignup;
    password.minLength = isSignup ? 8 : initialMinLength;
    password.autocomplete = isSignup ? 'new-password' : 'current-password';
    password.setAttribute('aria-describedby', isSignup ? 'strength-hint' : '');
    if (isSignup) {
      refresh();
    } else {
      submit.disabled = busy;
      submit.removeAttribute('aria-disabled');
    }
  }

  password.addEventListener('input', () => {
    password.setCustomValidity('');
    refresh();
  });
  form.elements.email?.addEventListener('input', refresh);
  signupTab.addEventListener('click', () => { isSignup = true; syncMode(); });
  signinTab.addEventListener('click', () => { isSignup = false; syncMode(); });

  form.addEventListener('submit', event => {
    if (isSignup && !Object.values(assess(password.value).requirements).every(Boolean)) {
      event.preventDefault();
      event.stopImmediatePropagation();
      password.setCustomValidity('Use at least 8 characters, including at least one letter, one number, and one symbol.');
      password.reportValidity();
      return;
    }
    if (isSignup && submit.disabled) {
      event.preventDefault();
      event.stopImmediatePropagation();
      refresh();
      return;
    }
    if (isSignup) {
      busy = true;
      submit.disabled = true;
    }
  }, true);

  new MutationObserver(() => {
    if (busy && !submit.disabled) {
      busy = false;
      if (isSignup && !form.hidden) refresh();
    }
  }).observe(submit, { attributes: true, attributeFilter: ['disabled'] });

  syncMode();
})();
