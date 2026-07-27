// ===== Tab switching =====
const showSignup = document.getElementById('showSignup');
const showLogin = document.getElementById('showLogin');
const signupCard = document.getElementById('signupCard');
const loginCard = document.getElementById('loginCard');

showSignup.addEventListener('click', () => {
  signupCard.classList.remove('hidden');
  loginCard.classList.add('hidden');
  showSignup.classList.add('active');
  showLogin.classList.remove('active');
});

showLogin.addEventListener('click', () => {
  loginCard.classList.remove('hidden');
  signupCard.classList.add('hidden');
  showLogin.classList.add('active');
  showSignup.classList.remove('active');
});

// ===== SIGN UP =====
const policyCheckbox = document.getElementById('policyCheckbox');
const signUpBtn = document.getElementById('signUpBtn');
const signupMessage = document.getElementById('signupMessage');

// Require the policy to be accepted before the button is even clickable
policyCheckbox.addEventListener('change', () => {
  signUpBtn.disabled = !policyCheckbox.checked;
});

signUpBtn.addEventListener('click', async () => {
  const email = document.getElementById('signupEmail').value.trim();
  const password = document.getElementById('signupPassword').value;

  if (!policyCheckbox.checked) {
    signupMessage.textContent = 'You must accept the policy statement to continue.';
    return;
  }

  const { data, error } = await supabaseClient.auth.signUp({
    email,
    password,
    options: {
      data: {
        policy_accepted_at: new Date().toISOString()
      }
    }
  });

  if (error) {
    signupMessage.textContent = error.message;
  } else {
    // A welcome email is sent separately via a Supabase Database Webhook
    // -> Edge Function (see supabase/functions/send-welcome-email).
    signupMessage.textContent = 'Account created! Check your email, then switch to the Log In tab.';
  }
});

// ===== LOG IN: step 1, send OTP =====
const loginMessage = document.getElementById('loginMessage');
const loginStep1 = document.getElementById('loginStep1');
const loginStep2 = document.getElementById('loginStep2');
let pendingEmail = '';

async function sendCode() {
  const email = document.getElementById('loginEmail').value.trim();
  if (!email) return;
  pendingEmail = email;

  const { error } = await supabaseClient.auth.signInWithOtp({
    email,
    options: { shouldCreateUser: false } // only existing accounts can log in
  });

  if (error) {
    loginMessage.textContent = error.message;
  } else {
    loginMessage.textContent = `Code sent to ${email}. Check your inbox.`;
    loginStep1.classList.add('hidden');
    loginStep2.classList.remove('hidden');
  }
}

document.getElementById('sendCodeBtn').addEventListener('click', sendCode);
document.getElementById('resendCodeBtn').addEventListener('click', sendCode);

// ===== LOG IN: step 2, verify OTP =====
document.getElementById('verifyCodeBtn').addEventListener('click', async () => {
  const token = document.getElementById('otpCode').value.trim();

  const { data, error } = await supabaseClient.auth.verifyOtp({
    email: pendingEmail,
    token,
    type: 'email'
  });

  if (error) {
    loginMessage.textContent = error.message;
    return;
  }

  // Check the account hasn't been deauthorized by the owner
  const profile = await getMyProfile();
  if (!profile || profile.status === 'deauthorized') {
    await supabaseClient.auth.signOut();
    loginMessage.textContent = 'This account has been deauthorized. Contact the site owner.';
    return;
  }

  await logActivity('login');

  // Route admins to the dashboard, everyone else to the homepage
  window.location.href = profile.role === 'admin' ? 'admin.html' : 'index.html';
});