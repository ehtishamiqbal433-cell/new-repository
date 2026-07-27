// ===== DOM references =====
const authView = document.getElementById('authView');
const appView = document.getElementById('appView');
const authMessage = document.getElementById('authMessage');
const userEmailSpan = document.getElementById('userEmail');
const notesList = document.getElementById('notesList');

const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');

// ===== AUTH: Sign Up =====
document.getElementById('signUpBtn').addEventListener('click', async () => {
  const email = emailInput.value.trim();
  const password = passwordInput.value;

  const { data, error } = await supabaseClient.auth.signUp({ email, password });

  if (error) {
    authMessage.textContent = error.message;
  } else {
    authMessage.textContent = 'Account created! Check your email to confirm, then log in.';
  }
});

// ===== AUTH: Log In =====
document.getElementById('signInBtn').addEventListener('click', async () => {
  const email = emailInput.value.trim();
  const password = passwordInput.value;

  const { data, error } = await supabaseClient.auth.signInWithPassword({ email, password });

  if (error) {
    authMessage.textContent = error.message;
  } else {
    showApp(data.user);
  }
});

// ===== AUTH: Log Out =====
document.getElementById('signOutBtn').addEventListener('click', async () => {
  await supabaseClient.auth.signOut();
  showAuth();
});

// ===== Check if already logged in on page load =====
async function checkSession() {
  const { data } = await supabaseClient.auth.getSession();
  if (data.session) {
    showApp(data.session.user);
  } else {
    showAuth();
  }
}

function showApp(user) {
  authView.classList.add('hidden');
  appView.classList.remove('hidden');
  userEmailSpan.textContent = user.email;
  loadNotes();
}

function showAuth() {
  appView.classList.add('hidden');
  authView.classList.remove('hidden');
  authMessage.textContent = '';
}

// ===== NOTES: Add a note =====
document.getElementById('addNoteBtn').addEventListener('click', async () => {
  const noteInput = document.getElementById('noteInput');
  const content = noteInput.value.trim();
  if (!content) return;

  const { data: userData } = await supabaseClient.auth.getUser();

  const { error } = await supabaseClient
    .from('notes')
    .insert({ content, user_id: userData.user.id });

  if (error) {
    alert('Error adding note: ' + error.message);
  } else {
    noteInput.value = '';
    loadNotes();
  }
});

// ===== NOTES: Load notes for the logged-in user =====
async function loadNotes() {
  const { data: notes, error } = await supabaseClient
    .from('notes')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error(error);
    return;
  }

  notesList.innerHTML = '';
  notes.forEach(note => {
    const li = document.createElement('li');
    li.textContent = note.content;

    const deleteBtn = document.createElement('button');
    deleteBtn.textContent = '×';
    deleteBtn.className = 'delete-btn';
    deleteBtn.addEventListener('click', async () => {
      await supabaseClient.from('notes').delete().eq('id', note.id);
      loadNotes();
    });

    li.appendChild(deleteBtn);
    notesList.appendChild(li);
  });
}

// Run on page load
checkSession();
