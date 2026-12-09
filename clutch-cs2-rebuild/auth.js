(() => {
  'use strict';

  const $ = (selector) => document.querySelector(selector);
  const authModal = $('#authModal');
  const goatModal = $('#goatModal');
  const authForm = $('#authForm');
  const authMessage = $('#authMessage');
  const authTitle = $('#authTitle');
  const authSubmit = $('#authSubmit');
  const authOpenBtn = $('#authOpenBtn');
  const authButtonLabel = $('#authButtonLabel');
  const logoutBtn = $('#logoutBtn');
  const authTabs = $('#authTabs');
  const authSignedIn = $('#authSignedIn');
  const authEmail = $('#authEmail');
  const authVerifyState = $('#authVerifyState');
  const passwordConfirmWrap = $('#passwordConfirmWrap');
  const privacyAccept = $('#privacyAccept');
  const privacyConsent = $('.auth-consent');
  const authCloseBtn = $('#authCloseBtn');
  const goatCloseBtn = $('#goatCloseBtn');
  const goatContinueBtn = $('#goatContinueBtn');
  const accountDeleteToggle = $('#accountDeleteToggle');
  const accountDeletePanel = $('#accountDeletePanel');
  const deleteAccountPassword = $('#deleteAccountPassword');
  const deleteAccountConfirm = $('#deleteAccountConfirm');

  if (!authModal || !authForm || !authOpenBtn) return;

  let currentUser = null;
  let mode = 'register';
  let busy = false;

  function setMessage(message, type = 'info') {
    authMessage.textContent = message || '';
    authMessage.className = `auth-message ${type}`;
  }

  function openModal(modal) {
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
  }

  function closeModal(modal) {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    if (!document.querySelector('.modal-backdrop.open')) {
      document.body.classList.remove('modal-open');
    }
  }

  function showGoatReveal() {
    closeModal(authModal);
    window.setTimeout(() => openModal(goatModal), 180);
  }

  function updateAccountButton() {
    const signedIn = Boolean(currentUser);
    logoutBtn.hidden = !signedIn;
    authButtonLabel.textContent = signedIn ? currentUser.email : 'РЕГИСТРАЦИЯ / ВХОД';
    authOpenBtn.classList.toggle('is-signed-in', signedIn);
  }

  function updateMode(nextMode) {
    mode = nextMode;
    const isRegister = mode === 'register';
    authTitle.innerHTML = isRegister ? 'СОЗДАЙ <em>АККАУНТ</em>' : 'СНОВА <em>В ИГРЕ</em>';
    authSubmit.innerHTML = isRegister ? 'ЗАРЕГИСТРИРОВАТЬСЯ <span>↗</span>' : 'ВОЙТИ В АККАУНТ <span>↗</span>';
    passwordConfirmWrap.hidden = !isRegister;
    $('#authPasswordConfirm').required = isRegister;
    privacyAccept.required = isRegister;
    privacyConsent.hidden = !isRegister;
    $('#authPasswordInput').autocomplete = isRegister ? 'new-password' : 'current-password';
    authTabs.querySelectorAll('[data-auth-mode]').forEach((tab) => {
      const active = tab.dataset.authMode === mode;
      tab.classList.toggle('active', active);
      tab.setAttribute('aria-selected', String(active));
    });
    setMessage('');
  }

  function openAuth() {
    if (currentUser) {
      authForm.hidden = true;
      authTabs.hidden = true;
      authSignedIn.hidden = false;
      authEmail.textContent = currentUser.email;
      authVerifyState.textContent = 'Аккаунт активен. Email пока не подтверждается письмом. Здесь можно удалить аккаунт и сохранённые сессии.';
      accountDeletePanel.hidden = true;
      accountDeleteToggle.setAttribute('aria-expanded', 'false');
      deleteAccountPassword.value = '';
      setMessage('');
    } else {
      authForm.hidden = false;
      authTabs.hidden = false;
      authSignedIn.hidden = true;
      updateMode('register');
    }
    openModal(authModal);
  }

  async function requestJson(url, options = {}) {
    const response = await fetch(url, {
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
      ...options
    });
    let payload = {};
    try { payload = await response.json(); } catch { /* keep generic error below */ }
    if (!response.ok) {
      const error = new Error(payload.error || 'Не удалось выполнить запрос. Попробуй ещё раз.');
      error.status = response.status;
      throw error;
    }
    return payload;
  }

  function setBusy(value) {
    busy = value;
    authSubmit.disabled = value;
    authSubmit.textContent = value ? 'ПОДОЖДИ...' : (mode === 'register' ? 'ЗАРЕГИСТРИРОВАТЬСЯ ↗' : 'ВОЙТИ В АККАУНТ ↗');
  }

  authOpenBtn.addEventListener('click', openAuth);
  authCloseBtn.addEventListener('click', () => closeModal(authModal));
  goatCloseBtn.addEventListener('click', () => closeModal(goatModal));
  goatContinueBtn.addEventListener('click', () => closeModal(goatModal));

  [authModal, goatModal].forEach((modal) => {
    modal.addEventListener('click', (event) => {
      if (event.target === modal) closeModal(modal);
    });
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      closeModal(authModal);
      closeModal(goatModal);
    }
  });

  authTabs.addEventListener('click', (event) => {
    const tab = event.target.closest('[data-auth-mode]');
    if (tab && !busy) updateMode(tab.dataset.authMode);
  });

  authForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (busy) return;

    const email = $('#authEmailInput').value.trim();
    const password = $('#authPasswordInput').value;
    const confirmPassword = $('#authPasswordConfirm').value;
    const acceptedPrivacy = privacyAccept.checked;

    if (mode === 'register' && !acceptedPrivacy) {
      setMessage('Прочитай информацию о конфиденциальности и поставь отметку согласия.', 'warning');
      return;
    }
    if (mode === 'register' && password.length < 10) {
      setMessage('Пароль должен содержать минимум 10 символов.', 'error');
      return;
    }
    if (mode === 'register' && password !== confirmPassword) {
      setMessage('Пароли не совпадают. Проверь оба поля.', 'error');
      return;
    }

    setBusy(true);
    setMessage(mode === 'register' ? 'Создаём аккаунт на сервере...' : 'Проверяем данные...');
    try {
      const endpoint = mode === 'register' ? '/api/auth/register' : '/api/auth/login';
      const payload = await requestJson(endpoint, {
        method: 'POST',
        body: JSON.stringify({ email, password })
      });
      currentUser = payload.user;
      updateAccountButton();
      authForm.reset();
      setMessage(mode === 'register' ? 'Аккаунт создан. Добро пожаловать в CLUTCH!' : 'Вход выполнен. С возвращением!', 'success');
      window.setTimeout(showGoatReveal, 450);
    } catch (error) {
      const message = error instanceof TypeError
        ? 'Не удалось связаться с сервером. Запусти проект командой npm start и открой http://localhost:3000.'
        : error.message;
      setMessage(message, error.status === 429 ? 'warning' : 'error');
    } finally {
      setBusy(false);
    }
  });


  accountDeleteToggle.addEventListener('click', () => {
    const willOpen = accountDeletePanel.hidden;
    accountDeletePanel.hidden = !willOpen;
    accountDeleteToggle.setAttribute('aria-expanded', String(willOpen));
    if (willOpen) deleteAccountPassword.focus();
  });

  deleteAccountConfirm.addEventListener('click', async () => {
    const password = deleteAccountPassword.value;
    if (password.length < 10) {
      authVerifyState.textContent = 'Введи текущий пароль, чтобы подтвердить удаление.';
      return;
    }
    if (!window.confirm('Удалить аккаунт CLUTCH и завершить все его сессии? Это действие нельзя отменить.')) return;
    deleteAccountConfirm.disabled = true;
    try {
      await requestJson('/api/auth/delete', { method: 'POST', body: JSON.stringify({ password }) });
      currentUser = null;
      updateAccountButton();
      closeModal(authModal);
      setMessage('Аккаунт и его сессии удалены.', 'success');
    } catch (error) {
      authVerifyState.textContent = error.message;
    } finally {
      deleteAccountConfirm.disabled = false;
      deleteAccountPassword.value = '';
    }
  });

  logoutBtn.addEventListener('click', async () => {
    try {
      await requestJson('/api/auth/logout', { method: 'POST', body: '{}' });
      currentUser = null;
      updateAccountButton();
      closeModal(authModal);
      setMessage('Ты вышел из аккаунта.', 'success');
    } catch (error) {
      window.alert(error.message);
    }
  });

  async function restoreSession() {
    try {
      const payload = await requestJson('/api/auth/me', { method: 'GET', headers: {} });
      currentUser = payload.user;
      updateAccountButton();
    } catch (error) {
      console.error('Could not restore CLUTCH session:', error.message);
    }
  }

  updateAccountButton();
  restoreSession();
})();
