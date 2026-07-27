async function init() {
  const { data: sessionData } = await supabaseClient.auth.getSession();

  if (!sessionData.session) {
    window.location.href = 'login.html';
    return;
  }

  const profile = await getMyProfile();

  // Hard gate: only role = 'admin' (the owner) gets past this point.
  // This check is UI-level; the real enforcement is the RLS policies
  // in schema.sql, which reject these queries at the database level
  // for any non-admin, even if someone bypasses the frontend.
  if (!profile || profile.role !== 'admin') {
    document.getElementById('accessDenied').classList.remove('hidden');
    return;
  }

  document.getElementById('adminPanel').classList.remove('hidden');
  loadUsers();
  loadActivityLog();
}

async function loadUsers() {
  const { data: users, error } = await supabaseClient
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false });

  const tbody = document.getElementById('usersTableBody');
  tbody.innerHTML = '';

  if (error) {
    console.error(error);
    return;
  }

  users.forEach(u => {
    const tr = document.createElement('tr');

    const actionBtn = document.createElement('button');
    actionBtn.textContent = u.status === 'active' ? 'Deauthorize' : 'Reauthorize';
    actionBtn.className = u.status === 'active' ? 'danger' : 'secondary';
    actionBtn.addEventListener('click', () => toggleUserStatus(u));

    tr.innerHTML = `
      <td>${u.email}</td>
      <td>${u.role}</td>
      <td class="status-${u.status}">${u.status}</td>
      <td>${new Date(u.created_at).toLocaleDateString()}</td>
    `;
    const actionTd = document.createElement('td');
    actionTd.appendChild(actionBtn);
    tr.appendChild(actionTd);

    tbody.appendChild(tr);
  });
}

async function toggleUserStatus(user) {
  const newStatus = user.status === 'active' ? 'deauthorized' : 'active';
  if (!confirm(`${newStatus === 'deauthorized' ? 'Deauthorize' : 'Reauthorize'} ${user.email}?`)) return;

  const { error } = await supabaseClient
    .from('profiles')
    .update({ status: newStatus })
    .eq('id', user.id);

  if (error) {
    alert('Failed: ' + error.message);
    return;
  }

  await logActivity('admin_status_change', { target_user: user.email, new_status: newStatus });
  loadUsers();
}

async function loadActivityLog() {
  const { data: log, error } = await supabaseClient
    .from('activity_log')
    .select('*, profiles(email)')
    .order('created_at', { ascending: false })
    .limit(100);

  const tbody = document.getElementById('logTableBody');
  tbody.innerHTML = '';

  if (error) {
    console.error(error);
    return;
  }

  log.forEach(entry => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${new Date(entry.created_at).toLocaleString()}</td>
      <td>${entry.profiles?.email || entry.user_id}</td>
      <td>${entry.action}</td>
      <td>${entry.details ? JSON.stringify(entry.details) : ''}</td>
    `;
    tbody.appendChild(tr);
  });
}

document.getElementById('signOutBtn').addEventListener('click', async () => {
  await supabaseClient.auth.signOut();
  window.location.href = 'index.html';
});

init();