(() => {
  const SUPABASE_URL = 'https://dmxpeilkzbcnnnatfwcc.supabase.co';
  const SUPABASE_KEY = 'sb_publishable_Ab_GjuAxv80dHjicg9wgvw_5ORk65yw';
  const db = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
  const pageUrl = window.location.origin + window.location.pathname;

  const navList = document.querySelector('nav ul');
  const slot = document.createElement(navList ? 'li' : 'div');
  slot.className = 'auth-slot';
  if (navList) navList.appendChild(slot);
  else (document.querySelector('header') || document.body).appendChild(slot);

  const openBtn = document.createElement('button');
  openBtn.type = 'button';
  openBtn.className = 'signup-btn';
  openBtn.textContent = 'Sign In';

  const greeting = document.createElement('span');
  greeting.className = 'auth-greeting';

  const logoutBtn = document.createElement('button');
  logoutBtn.type = 'button';
  logoutBtn.className = 'signup-btn signup-btn-ghost';
  logoutBtn.textContent = 'Log out';
  logoutBtn.addEventListener('click', () => db.auth.signOut());

  function showLoggedOut() {
    slot.replaceChildren(openBtn);
  }

  function showLoggedIn(user) {
    const meta = user.user_metadata || {};
    const name = meta.display_name || meta.full_name || meta.name || user.email;
    greeting.textContent = 'Hello, ' + name;
    slot.replaceChildren(greeting, logoutBtn);
  }

  const overlay = document.createElement('div');
  overlay.className = 'signup-overlay';
  overlay.hidden = true;
  overlay.innerHTML = `
    <div class="signup-modal" role="dialog" aria-modal="true" aria-labelledby="auth-title">
      <button type="button" class="signup-close" aria-label="Close">&times;</button>
      <h2 id="auth-title"></h2>
      <p id="auth-hint" class="auth-hint" hidden></p>

      <form id="auth-form">
        <div id="auth-name-field">
          <label for="auth-name">Display name</label>
          <input type="text" id="auth-name" minlength="2" maxlength="30" autocomplete="nickname">
        </div>

        <div id="auth-email-field">
          <label for="auth-email">Email</label>
          <input type="email" id="auth-email" autocomplete="email">
        </div>

        <div id="auth-password-field">
          <label for="auth-password" id="auth-password-label">Password</label>
          <input type="password" id="auth-password">
        </div>

        <div id="auth-forgot-row" class="forgot-row">
          <button type="button" class="link-btn" id="auth-forgot-btn">Forgot password?</button>
        </div>

        <button type="submit" class="signup-submit"></button>
        <p id="auth-message" role="status"></p>
      </form>

      <div id="auth-social">
        <div class="auth-divider"><span>or</span></div>
        <button type="button" class="google-btn" id="auth-google">
          <svg viewBox="0 0 48 48" width="18" height="18" aria-hidden="true">
            <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
            <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
            <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
            <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
          </svg>
          <span>Continue with Google</span>
        </button>
      </div>

      <p class="auth-switch" id="auth-switch-row">
        <span id="auth-switch-text"></span>
        <button type="button" class="link-btn" id="auth-switch-btn"></button>
      </p>
    </div>`;
  document.body.appendChild(overlay);

  const $ = (sel) => overlay.querySelector(sel);
  const form = $('#auth-form');
  const title = $('#auth-title');
  const hint = $('#auth-hint');
  const nameField = $('#auth-name-field');
  const nameInput = $('#auth-name');
  const emailField = $('#auth-email-field');
  const emailInput = $('#auth-email');
  const passwordField = $('#auth-password-field');
  const passwordInput = $('#auth-password');
  const passwordLabel = $('#auth-password-label');
  const forgotRow = $('#auth-forgot-row');
  const social = $('#auth-social');
  const message = $('#auth-message');
  const submitBtn = $('.signup-submit');
  const googleBtn = $('#auth-google');
  const switchRow = $('#auth-switch-row');
  const switchText = $('#auth-switch-text');
  const switchBtn = $('#auth-switch-btn');

  const MODES = {
    signin: {
      title: 'Sign in', submit: 'Sign in',
      name: false, email: true, password: true, forgot: true, social: true,
      switchTo: 'signup', switchText: "Don't have an account?", switchBtn: 'Sign up'
    },
    signup: {
      title: 'Create an account', submit: 'Sign up',
      name: true, email: true, password: true, forgot: false, social: true,
      switchTo: 'signin', switchText: 'Already have an account?', switchBtn: 'Log in'
    },
    forgot: {
      title: 'Reset your password', submit: 'Send reset link',
      hint: "Enter your email and we'll send you a link to reset your password.",
      name: false, email: true, password: false, forgot: false, social: false,
      switchTo: 'signin', switchText: 'Remembered it?', switchBtn: 'Back to sign in'
    },
    reset: {
      title: 'Choose a new password', submit: 'Update password',
      hint: 'Enter a new password for your account.',
      name: false, email: false, password: true, passwordLabel: 'New password',
      forgot: false, social: false, switchTo: null
    }
  };

  let mode = 'signin';

  function say(text, kind) {
    message.className = kind === 'error' ? 'signup-error' : kind === 'ok' ? 'signup-ok' : '';
    message.textContent = text;
  }

  function setMode(next) {
    const c = MODES[next];
    mode = next;

    title.textContent = c.title;
    submitBtn.textContent = c.submit;
    hint.textContent = c.hint || '';
    hint.hidden = !c.hint;

    nameField.hidden = !c.name;         nameInput.required = c.name;
    emailField.hidden = !c.email;       emailInput.required = c.email;
    passwordField.hidden = !c.password; passwordInput.required = c.password;

    passwordLabel.textContent = c.passwordLabel || 'Password';
    passwordInput.autocomplete = next === 'signin' ? 'current-password' : 'new-password';
    passwordInput.minLength = (next === 'signup' || next === 'reset') ? 8 : 0;

    forgotRow.hidden = !c.forgot;
    social.hidden = !c.social;

    switchRow.hidden = !c.switchTo;
    if (c.switchTo) {
      switchText.textContent = c.switchText;
      switchBtn.textContent = c.switchBtn;
    }

    say('', '');
  }

  function focusFirst() {
    const first = [nameField, emailField, passwordField]
      .find((f) => !f.hidden)?.querySelector('input');
    if (first) first.focus();
  }

  function openModal(startMode) {
    setMode(startMode);
    overlay.hidden = false;
    document.body.style.overflow = 'hidden';
    focusFirst();
  }

  function closeModal() {
    overlay.hidden = true;
    document.body.style.overflow = '';
    form.reset();
    say('', '');
  }

  openBtn.addEventListener('click', () => openModal('signin'));
  $('#auth-forgot-btn').addEventListener('click', () => { setMode('forgot'); focusFirst(); });
  switchBtn.addEventListener('click', () => { setMode(MODES[mode].switchTo); focusFirst(); });
  $('.signup-close').addEventListener('click', closeModal);
  overlay.addEventListener('click', (e) => { if (e.target === overlay) closeModal(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !overlay.hidden) closeModal(); });

  googleBtn.addEventListener('click', async () => {
    say('Redirecting to Google...', '');
    googleBtn.disabled = true;

    const { error } = await db.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: pageUrl }
    });

    if (error) {
      googleBtn.disabled = false;
      say(error.message, 'error');
    }
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    submitBtn.disabled = true;
    say('Please wait...', '');

    const email = emailInput.value;
    const password = passwordInput.value;

    if (mode === 'signin') {
      const { error } = await db.auth.signInWithPassword({ email, password });
      submitBtn.disabled = false;
      if (error) say(error.message, 'error');
      else closeModal();

    } else if (mode === 'signup') {
      const { data, error } = await db.auth.signUp({
        email,
        password,
        options: {
          data: { display_name: nameInput.value.trim() },
          emailRedirectTo: pageUrl
        }
      });
      submitBtn.disabled = false;
      if (error) {
        say(error.message, 'error');
      } else if (data.session) {
        closeModal();
      } else {
        say('Check your email to confirm your account.', 'ok');
        form.reset();
      }

    } else if (mode === 'forgot') {
      const { error } = await db.auth.resetPasswordForEmail(email, { redirectTo: pageUrl });
      submitBtn.disabled = false;
      if (error) say(error.message, 'error');
      else say("If an account exists for that email, we've sent a link to reset your password.", 'ok');

    } else if (mode === 'reset') {
      const { error } = await db.auth.updateUser({ password });
      submitBtn.disabled = false;
      if (error) {
        say(error.message, 'error');
      } else {
        say('Password updated. You are signed in.', 'ok');
        setTimeout(closeModal, 1500);
      }
    }
  });

  showLoggedOut();
  db.auth.getSession().then(({ data }) => {
    if (data.session) showLoggedIn(data.session.user);
  });
  db.auth.onAuthStateChange((event, session) => {
    if (event === 'PASSWORD_RECOVERY') openModal('reset');
    if (session) showLoggedIn(session.user);
    else showLoggedOut();
  });
})();