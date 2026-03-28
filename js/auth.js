/* ============================================================
   ChristHub — Auth Module (auth.js)
   Handles: Login, Signup, Forgot Password, Session
   ============================================================ */

const Auth = (() => {

  /* ── STATE ── */
  let currentUser = null;
  let selectedRole = 'admin';

  /* Registered users (in-memory, seeded from data.js) */
  let registeredUsers = [...CH_DATA.users];

  /* ── HELPERS ── */
  function showAuthPage(id) {
    document.querySelectorAll('.auth-page').forEach(p => p.classList.remove('active'));
    const el = document.getElementById(id);
    if (el) el.classList.add('active');
  }

  function showAlert(containerId, msg, type = 'error') {
    const el = document.getElementById(containerId);
    if (!el) return;
    el.textContent = msg;
    el.className = `alert-msg ${type} show`;
    setTimeout(() => el.classList.remove('show'), 4500);
  }

  function clearAlerts() {
    document.querySelectorAll('.alert-msg').forEach(el => {
      el.classList.remove('show');
    });
  }

  function validateEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  }

  function validatePassword(pw) {
    return pw && pw.length >= 6;
  }

  function setFieldError(inputId, errorId, msg) {
    const inp = document.getElementById(inputId);
    const err = document.getElementById(errorId);
    if (inp) inp.classList.add('error-field');
    if (err) { err.textContent = msg; err.classList.add('show'); }
  }

  function clearFieldErrors(ids) {
    ids.forEach(id => {
      const inp = document.getElementById(id);
      const err = document.getElementById(id + 'Err');
      if (inp) inp.classList.remove('error-field');
      if (err) err.classList.remove('show');
    });
  }

  /* ── ROLE SELECTOR ── */
  function setRole(role, el) {
    selectedRole = role;
    document.querySelectorAll('.role-tab').forEach(t => t.classList.remove('active'));
    if (el) el.classList.add('active');
    // Update signup role tabs too
    document.querySelectorAll(`[data-role="${role}"]`).forEach(t => t.classList.add('active'));
  }

  /* ── LOGIN ── */
  function doLogin() {
    clearAlerts();
    const email    = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPass').value;
    clearFieldErrors(['loginEmail', 'loginPass']);

    let hasError = false;
    if (!validateEmail(email)) {
      setFieldError('loginEmail', 'loginEmailErr', 'Please enter a valid email address.');
      hasError = true;
    }
    if (!password) {
      setFieldError('loginPass', 'loginPassErr', 'Please enter your password.');
      hasError = true;
    }
    if (hasError) return;

    const user = registeredUsers.find(u =>
      u.email.toLowerCase() === email.toLowerCase() && u.password === password
    );

    if (!user) {
      showAlert('loginAlert', 'Incorrect email or password. Please try again.');
      return;
    }

    if (user.role !== selectedRole) {
      showAlert('loginAlert', `This account is registered as a ${user.role}. Please select the correct role.`);
      return;
    }

    currentUser = user;
    launchApp(user);
  }

  /* ── SIGNUP ── */
  function doSignup() {
    clearAlerts();
    const name     = document.getElementById('signupName').value.trim();
    const email    = document.getElementById('signupEmail').value.trim();
    const phone    = document.getElementById('signupPhone').value.trim();
    const password = document.getElementById('signupPass').value;
    const confirm  = document.getElementById('signupConfirm').value;
    const role     = selectedRole;
    clearFieldErrors(['signupName','signupEmail','signupPhone','signupPass','signupConfirm']);

    let hasError = false;
    if (!name || name.length < 2) {
      setFieldError('signupName', 'signupNameErr', 'Please enter your full name (at least 2 characters).');
      hasError = true;
    }
    if (!validateEmail(email)) {
      setFieldError('signupEmail', 'signupEmailErr', 'Please enter a valid email address.');
      hasError = true;
    }
    if (!validatePassword(password)) {
      setFieldError('signupPass', 'signupPassErr', 'Password must be at least 6 characters.');
      hasError = true;
    }
    if (password !== confirm) {
      setFieldError('signupConfirm', 'signupConfirmErr', 'Passwords do not match.');
      hasError = true;
    }
    if (hasError) return;

    const exists = registeredUsers.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (exists) {
      showAlert('signupAlert', 'An account with this email already exists. Please log in instead.');
      return;
    }

    const words  = name.split(' ');
    const avatar = (words[0][0] + (words[1] ? words[1][0] : words[0][1] || '')).toUpperCase();
    const newUser = {
      id: registeredUsers.length + 1,
      name, email, password, phone, role,
      avatar,
      dept: role === 'admin' ? 'Leadership' : 'General'
    };
    registeredUsers.push(newUser);
    currentUser = newUser;
    showAlert('signupAlert', 'Account created successfully! Welcome to ChristHub.', 'success');
    setTimeout(() => launchApp(newUser), 900);
  }

  /* ── FORGOT PASSWORD ── */
  function doForgotPassword() {
    clearAlerts();
    const email = document.getElementById('forgotEmail').value.trim();
    clearFieldErrors(['forgotEmail']);

    if (!validateEmail(email)) {
      setFieldError('forgotEmail', 'forgotEmailErr', 'Please enter a valid email address.');
      return;
    }

    const user = registeredUsers.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (!user) {
      showAlert('forgotAlert', 'No account found with that email address.', 'error');
      return;
    }

    showAlert('forgotAlert', `A password reset link has been sent to ${email}. (Demo: your password is "${user.password}")`, 'success');
  }

  /* ── LAUNCH APP ── */
  function launchApp(user) {
    document.querySelectorAll('.auth-page').forEach(p => p.classList.remove('active'));
    App.init(user);
  }

  /* ── LOGOUT ── */
  function logout() {
    currentUser = null;
    document.getElementById('appShell').classList.remove('active');
    showAuthPage('loginPage');
    // Clear form fields
    ['loginEmail','loginPass','signupName','signupEmail','signupPhone','signupPass','signupConfirm','forgotEmail'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.value = '';
    });
  }

  /* ── TOGGLE PASSWORD VISIBILITY ── */
  function togglePassword(inputId, btnEl) {
    const inp = document.getElementById(inputId);
    if (!inp) return;
    if (inp.type === 'password') {
      inp.type = 'text';
      btnEl.textContent = '🙈';
    } else {
      inp.type = 'password';
      btnEl.textContent = '👁';
    }
  }

  /* ── PUBLIC API ── */
  return { showAuthPage, doLogin, doSignup, doForgotPassword, setRole, logout, togglePassword, getCurrentUser: () => currentUser };

})();
