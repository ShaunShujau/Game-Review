(() => {
  const SUPABASE_URL = 'https://dmxpeilkzbcnnnatfwcc.supabase.co';
  const SUPABASE_KEY = 'sb_publishable_Ab_GjuAxv80dHjicg9wgvw_5ORk65yw';
  const db = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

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
      <form id="auth-form">
        <div id="auth-name-field">
          <label for="auth-name">Display name</label>
          <input type="text" id="auth-name" minlength="2" maxlength="30" autocomplete="nickname">
        </div>

        <label for="auth-email">Email</label>
        <input type="email" id="auth-email" required autocomplete="email">

        <label for="auth-password">Password</label>
        <input type="password" id="auth-password" required>

        <button type="submit" class="signup-submit"></button>
        <p id="auth-message" role="status"></p>
      </form>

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

      <p class="auth-switch">
        <span id="auth-switch-text"></span>
        <button type="button" class="link-btn" id="auth-switch-btn"></button>
      </p>
    </div>`;
  document.body.appendChild(overlay);

  const form = overlay.querySelector('#auth-form');
  const title = overlay.querySelector('#auth-title');
  const nameField = overlay.querySelector('#auth-name-field');
  const nameInput = overlay.querySelector('#auth-name');
  const emailInput = overlay.querySelector('#auth-email');
  const passwordInput = overlay.querySelector('#auth-password');
  const message = overlay.querySelector('#auth-message');
  const submitBtn = overlay.querySelector('.signup-submit');
  const googleBtn = overlay.querySelector('#auth-google');
  const switchText = overlay.querySelector('#auth-switch-text');
  const switchBtn = overlay.querySelector('#auth-switch-btn');

  let mode = 'signin';

  function setMode(next) {
    mode = next;
    const signingUp = mode === 'signup';

    title.textContent = signingUp ? 'Create an account' : 'Sign in';
    submitBtn.textContent = signingUp ? 'Sign up' : 'Sign in';

    nameField.hidden = !signingUp;
    nameInput.required = signingUp;

    passwordInput.autocomplete = signingUp ? 'new-password' : 'current-password';
    passwordInput.minLength = signingUp ? 8 : 0;

    switchText.textContent = signingUp ? 'Already have an account?' : "Don't have an account?";
    switchBtn.textContent = signingUp ? 'Log in' : 'Sign up';

    message.className = '';
    message.textContent = '';
  }

  function openModal(startMode) {
    setMode(startMode);
    overlay.hidden = false;
    document.body.style.overflow = 'hidden';
    (startMode === 'signup' ? nameInput : emailInput).focus();
  }

  function closeModal() {
    overlay.hidden = true;
    document.body.style.overflow = '';
    form.reset();
    message.textContent = '';
  }

  openBtn.addEventListener('click', () => openModal('signin'));
  switchBtn.addEventListener('click', () => {
    setMode(mode === 'signin' ? 'signup' : 'signin');
    (mode === 'signup' ? nameInput : emailInput).focus();
  });
  overlay.querySelector('.signup-close').addEventListener('click', closeModal);
  overlay.addEventListener('click', (e) => { if (e.target === overlay) closeModal(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !overlay.hidden) closeModal(); });

  googleBtn.addEventListener('click', async () => {
    message.className = '';
    message.textContent = 'Redirecting to Google...';
    googleBtn.disabled = true;

    const { error } = await db.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.origin + window.location.pathname }
    });

    if (error) {
      googleBtn.disabled = false;
      message.className = 'signup-error';
      message.textContent = error.message;
    }
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    message.className = '';
    message.textContent = mode === 'signup' ? 'Creating your account...' : 'Signing you in...';
    submitBtn.disabled = true;

    const email = emailInput.value;
    const password = passwordInput.value;

    if (mode === 'signin') {
      const { error } = await db.auth.signInWithPassword({ email, password });
      submitBtn.disabled = false;
      if (error) {
        message.className = 'signup-error';
        message.textContent = error.message;
      } else {
        closeModal();
      }
      return;
    }

    const { data, error } = await db.auth.signUp({
      email,
      password,
      options: {
        data: { display_name: nameInput.value.trim() },
        emailRedirectTo: window.location.origin + window.location.pathname
      }
    });
    submitBtn.disabled = false;

    if (error) {
      message.className = 'signup-error';
      message.textContent = error.message;
    } else if (data.session) {
      closeModal();
    } else {
      message.className = 'signup-ok';
      message.textContent = 'Check your email to confirm your account.';
      form.reset();
    }
  });

  showLoggedOut();
  db.auth.getSession().then(({ data }) => {
    if (data.session) showLoggedIn(data.session.user);
  });
  db.auth.onAuthStateChange((_event, session) => {
    if (session) showLoggedIn(session.user);
    else showLoggedOut();
  });
})();