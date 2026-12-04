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
    const name = user.user_metadata?.display_name || user.email;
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