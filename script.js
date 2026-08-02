(function () {
  'use strict';

  var STORAGE_KEY = 'studently_students';
  var SETTINGS_KEY = 'studently_settings';
  var ACCOUNT_KEY = 'studently_account';
  var SESSION_KEY = 'studently_session';
  var TEACHERS_KEY = 'studently_teachers';
  var REQUESTS_KEY = 'studently_requests';
  var REPORTS_KEY = 'studently_reports';
  var ATTENDANCE_KEY = 'studently_attendance';
  var HOMEWORK_KEY = 'studently_homework';
  var gradients = ['avatar-blue', 'avatar-green', 'avatar-orange', 'avatar-pink'];
  var fallbackStudents = [
    { id: 'STU-1001', firstName: 'Olivia', lastName: 'Martin', email: 'olivia.martin@email.com', phone: '+1 555 013 2864', className: 'University', gender: 'Female', joined: '2026-07-28', status: 'Active', notes: '', photo: '' },
    { id: 'STU-1002', firstName: 'Noah', lastName: 'Williams', email: 'noah.williams@email.com', phone: '+1 555 019 0472', className: 'College', gender: 'Male', joined: '2026-07-24', status: 'Active', notes: '', photo: '' },
    { id: 'STU-1003', firstName: 'Emma', lastName: 'Johnson', email: 'emma.johnson@email.com', phone: '+1 555 018 6618', className: 'University', gender: 'Female', joined: '2026-07-18', status: 'Active', notes: '', photo: '' },
    { id: 'STU-1004', firstName: 'Liam', lastName: 'Brown', email: 'liam.brown@email.com', phone: '+1 555 016 3390', className: 'College', gender: 'Male', joined: '2026-07-12', status: 'Pending', notes: '', photo: '' },
    { id: 'STU-1005', firstName: 'Ava', lastName: 'Davis', email: 'ava.davis@email.com', phone: '+1 555 011 9047', className: 'University', gender: 'Female', joined: '2026-07-04', status: 'Active', notes: '', photo: '' }
  ];
  var fallbackTeachers = [
    { id: 'TCH-1001', name: 'Priya Sharma', email: 'priya.sharma@studently.edu', subject: 'Mathematics', status: 'Active' },
    { id: 'TCH-1002', name: 'Daniel Carter', email: 'daniel.carter@studently.edu', subject: 'Science', status: 'Active' }
  ];
  var fallbackRequests = [
    { id: 'REQ-1001', teacher: 'Priya Sharma', subject: 'Classroom supplies', details: 'Request for geometry kits for Class 10-A.', date: '2026-08-01', status: 'Pending' },
    { id: 'REQ-1002', teacher: 'Daniel Carter', subject: 'Schedule change', details: 'Move Friday lab session to Thursday afternoon.', date: '2026-07-30', status: 'Pending' }
  ];
  var fallbackReports = [
    { id: 'RPT-1001', teacher: 'Daniel Carter', title: 'Monthly attendance report', details: 'Attendance summary for the science department.', date: '2026-07-31', status: 'Pending' }
  ];

  function readCollection(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      if (!raw) {
        localStorage.setItem(key, JSON.stringify(fallback));
        return fallback.slice();
      }
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : fallback.slice();
    } catch (error) {
      return fallback.slice();
    }
  }

  function saveCollection(key, records) {
    localStorage.setItem(key, JSON.stringify(records));
  }

  function readAccount() {
    try {
      var saved = JSON.parse(localStorage.getItem(ACCOUNT_KEY) || 'null');
      if (saved && saved.username && saved.password) return saved;
      var defaultAccount = { username: 'admin', password: 'admin123', name: 'Admin' };
      localStorage.setItem(ACCOUNT_KEY, JSON.stringify(defaultAccount));
      return defaultAccount;
    } catch (error) {
      return { username: 'admin', password: 'admin123', name: 'Admin' };
    }
  }

  function isAuthPage() {
    var page = document.body.getAttribute('data-page');
    return page === 'login';
  }

  function readSession() {
    var raw = localStorage.getItem(SESSION_KEY);
    if (raw === 'active') return { role: 'admin', name: 'Admin' };
    try {
      var session = JSON.parse(raw || 'null');
      return session && session.role ? session : null;
    } catch (error) {
      return null;
    }
  }

  function protectPage() {
    if (isAuthPage()) return true;
    var session = readSession();
    var page = document.body.getAttribute('data-page');
    var teacherPages = ['dashboard', 'students', 'add-student', 'teacher-dashboard'];
    var allowed = session && ((session.role === 'student' && page === 'student-dashboard') || (session.role === 'teacher' && teacherPages.indexOf(page) !== -1) || (session.role === 'admin' && page !== 'teacher-dashboard' && page !== 'student-dashboard'));
    if (!allowed) {
      window.location.replace('login.html');
      return false;
    }
    return true;
  }

  function readStudents() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(fallbackStudents));
        return fallbackStudents.slice();
      }
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.map(function (student) { student.className = normalizeEducationType(student.className); return student; }) : fallbackStudents.slice();
    } catch (error) {
      return fallbackStudents.slice();
    }
  }

  function saveStudents(students) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
  }

  function normalizeEducationType(value) {
    if (value === 'University' || value === 'College') return value;
    return String(value || '').indexOf('Class') === 0 ? 'College' : value;
  }

  function initEducationOptions() {
    document.querySelectorAll('select[name="className"], #classFilter, #teacherClassFilter').forEach(function (select) {
      var isFilter = select.id === 'classFilter' || select.id === 'teacherClassFilter';
      select.innerHTML = '<option>' + (isFilter ? (select.id === 'classFilter' ? 'All education types' : 'All education types') : 'Select education type') + '</option><option>University</option><option>College</option>';
    });
  }

  function readSettings() {
    try {
      return Object.assign({ theme: 'light', notifications: true, compact: false }, JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}'));
    } catch (error) {
      return { theme: 'light', notifications: true, compact: false };
    }
  }

  function saveSettings(settings) {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  }

  function escapeHtml(value) {
    return String(value || '').replace(/[&<>"']/g, function (character) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[character];
    });
  }

  function formatDate(dateString) {
    if (!dateString) return '—';
    var date = new Date(dateString + 'T00:00:00');
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }

  function initials(student) {
    return ((student.firstName || '').charAt(0) + (student.lastName || '').charAt(0)).toUpperCase() || '?';
  }

  function studentAvatar(student, index) {
    if (student.photo) return '<img class="student-avatar" src="' + escapeHtml(student.photo) + '" alt="">';
    return '<span class="student-avatar ' + gradients[(index || 0) % gradients.length] + '">' + escapeHtml(initials(student)) + '</span>';
  }

  function statusMarkup(status) {
    var normalized = (status || 'Active').toLowerCase();
    return '<span class="status-pill status-' + (normalized === 'active' ? 'active' : normalized === 'pending' ? 'pending' : 'inactive') + '">' + escapeHtml(status || 'Active') + '</span>';
  }

  function showToast(message, type) {
    var region = document.getElementById('toastRegion');
    if (!region) return;
    var toast = document.createElement('div');
    toast.className = 'toast ' + (type || 'success');
    toast.textContent = message;
    region.appendChild(toast);
    window.setTimeout(function () { toast.remove(); }, 3200);
  }

  function confirmDelete(student, callback, kind) {
    var label = kind || 'student';
    var name = student.name || ((student.firstName || '') + ' ' + (student.lastName || '')).trim();
    var backdrop = document.createElement('div');
    backdrop.className = 'modal-backdrop';
    backdrop.innerHTML = '<div class="modal" role="dialog" aria-modal="true" aria-labelledby="deleteTitle"><h2 id="deleteTitle">Delete ' + escapeHtml(label) + '?</h2><p>This will permanently remove <strong>' + escapeHtml(name) + '</strong> from your records. This action cannot be undone.</p><div class="modal-actions"><button class="button button-secondary" data-close>Cancel</button><button class="button button-danger" data-confirm>Delete ' + escapeHtml(label) + '</button></div></div>';
    document.body.appendChild(backdrop);
    backdrop.querySelector('[data-close]').addEventListener('click', function () { backdrop.remove(); });
    backdrop.querySelector('[data-confirm]').addEventListener('click', function () { backdrop.remove(); callback(); });
    backdrop.addEventListener('click', function (event) { if (event.target === backdrop) backdrop.remove(); });
  }

  function wireGlobalActions() {
    var toggle = document.getElementById('menuToggle');
    var sidebar = document.getElementById('sidebar');
    if (toggle && sidebar) toggle.addEventListener('click', function () { sidebar.classList.toggle('open'); });
    document.querySelectorAll('[data-action="notifications"]').forEach(function (button) {
      button.addEventListener('click', function () { showToast('You are all caught up.', 'success'); });
    });
    document.querySelectorAll('[data-action="profile"]').forEach(function (button) {
      button.addEventListener('click', function () { window.location.href = 'settings.html'; });
    });
    document.querySelectorAll('[data-action="logout"]').forEach(function (button) {
      button.addEventListener('click', function () {
        localStorage.removeItem(SESSION_KEY);
        window.location.replace('login.html');
      });
    });
    document.querySelectorAll('[data-action="export"]').forEach(function (button) { button.addEventListener('click', exportCsv); });
    var session = readSession();
    if (session && session.role === 'teacher') {
      document.querySelectorAll('[data-admin-only]').forEach(function (element) { element.remove(); });
    }
    if (session && session.role === 'teacher') {
      document.querySelectorAll('.main-nav a[href="teachers.html"], .main-nav a[href="requests.html"], .main-nav a[href="reports.html"], .main-nav a[href="settings.html"], [data-action="profile"]').forEach(function (element) { element.style.display = 'none'; });
      document.querySelectorAll('.profile-mini strong').forEach(function (element) { element.textContent = session.name; });
      document.querySelectorAll('.profile-mini small').forEach(function (element) { element.textContent = 'Teacher'; });
    }
  }

  function exportCsv() {
    var students = readStudents();
    var rows = [['Student ID', 'First name', 'Last name', 'Email', 'Phone', 'Class', 'Joined date', 'Status']];
    students.forEach(function (student) { rows.push([student.id, student.firstName, student.lastName, student.email, student.phone, student.className, student.joined, student.status]); });
    var csv = rows.map(function (row) { return row.map(function (value) { return '"' + String(value || '').replace(/"/g, '""') + '"'; }).join(','); }).join('\n');
    var link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
    link.download = 'studently-students.csv';
    link.click();
    URL.revokeObjectURL(link.href);
    showToast('Student report exported successfully.', 'success');
  }

  function renderStudentRow(student, index) {
    return '<tr><td><div class="student-cell">' + studentAvatar(student, index) + '<div><div class="student-name">' + escapeHtml(student.firstName + ' ' + student.lastName) + '</div><div class="student-email">' + escapeHtml(student.email) + ' · ' + ((student.examMarks || []).length) + ' exam mark(s)</div></div></div></td><td>' + escapeHtml(student.id) + '</td><td>' + escapeHtml(student.className) + '</td><td>' + formatDate(student.joined) + '</td><td>' + statusMarkup(student.status) + '</td><td><span class="student-row-actions"><button class="row-action" type="button" data-credentials-id="' + escapeHtml(student.id) + '" aria-label="Edit student login">Login</button><button class="row-action" type="button" data-delete-id="' + escapeHtml(student.id) + '" aria-label="Delete student">•••</button></span></td></tr>';
  }

  function wireCredentialButtons(container, onSave) {
    container.querySelectorAll('[data-credentials-id]').forEach(function (button) {
      button.addEventListener('click', function () {
        var students = readStudents();
        var student = students.find(function (item) { return item.id === button.getAttribute('data-credentials-id'); });
        if (!student) return;
        var backdrop = document.createElement('div');
        backdrop.className = 'modal-backdrop';
        backdrop.innerHTML = '<form class="modal credential-modal"><h2>Student login</h2><p>Set or change login credentials for <strong>' + escapeHtml(student.firstName + ' ' + student.lastName) + '</strong>.</p><label class="field"><span class="field-label">Username</span><input name="username" value="' + escapeHtml(student.username || '') + '" required></label><label class="field"><span class="field-label">New password</span><input name="password" type="password" minlength="6" placeholder="Leave blank to keep current password"></label><p class="auth-error" data-credential-error></p><div class="modal-actions"><button class="button button-secondary" type="button" data-close>Cancel</button><button class="button button-primary" type="submit">Save credentials</button></div></form>';
        document.body.appendChild(backdrop);
        backdrop.querySelector('[data-close]').addEventListener('click', function () { backdrop.remove(); });
        backdrop.querySelector('form').addEventListener('submit', function (event) {
          event.preventDefault();
          var data = Object.fromEntries(new FormData(event.currentTarget).entries());
          var username = data.username.trim();
          var error = backdrop.querySelector('[data-credential-error]');
          var duplicate = students.some(function (item) { return item.id !== student.id && (item.username || '').toLowerCase() === username.toLowerCase(); });
          if (!username || duplicate || (data.password && data.password.length < 6)) {
            error.textContent = duplicate ? 'That username is already in use.' : 'Username is required and passwords must be at least 6 characters.';
            return;
          }
          student.username = username;
          if (data.password) student.password = data.password;
          saveStudents(students);
          backdrop.remove();
          onSave();
          showToast('Student login credentials saved.', 'success');
        });
      });
    });
  }

  function wireDeleteButtons(container, onDelete) {
    container.querySelectorAll('[data-delete-id]').forEach(function (button) {
      button.addEventListener('click', function () {
        var students = readStudents();
        var student = students.find(function (item) { return item.id === button.getAttribute('data-delete-id'); });
        if (student) confirmDelete(student, function () { saveStudents(students.filter(function (item) { return item.id !== student.id; })); onDelete(); showToast('Student deleted.', 'success'); });
      });
    });
  }

  function initDashboard() {
    var students = readStudents();
    var active = students.filter(function (student) { return (student.status || '').toLowerCase() === 'active'; }).length;
    var male = students.filter(function (student) { return (student.gender || '').toLowerCase() === 'male'; }).length;
    var female = students.filter(function (student) { return (student.gender || '').toLowerCase() === 'female'; }).length;
    var since = new Date(); since.setDate(since.getDate() - 30);
    var recent = students.filter(function (student) { return new Date(student.joined + 'T00:00:00') >= since; }).length;
    var total = document.getElementById('totalStudents');
    var activeElement = document.getElementById('activeStudents');
    var newElement = document.getElementById('newStudents');
    if (total) total.textContent = students.length;
    if (activeElement) activeElement.textContent = active;
    if (newElement) newElement.textContent = recent;
    var maleElement = document.getElementById('maleStudents');
    var femaleElement = document.getElementById('femaleStudents');
    var teacherElement = document.getElementById('totalTeachers');
    if (maleElement) maleElement.textContent = male;
    if (femaleElement) femaleElement.textContent = female;
    if (teacherElement) teacherElement.textContent = readCollection(TEACHERS_KEY, fallbackTeachers).length;
    renderEnrollmentChart(students);
    initChartMarker();
    var recentContainer = document.getElementById('recentStudents');
    if (!recentContainer) return;
    var rows = students.slice().sort(function (a, b) { return new Date(b.joined) - new Date(a.joined); }).slice(0, 5);
    recentContainer.innerHTML = rows.length ? rows.map(renderStudentRow).join('') : '<tr><td colspan="6" class="empty-state">No students yet. Add your first student to get started.</td></tr>';
    wireCredentialButtons(recentContainer, initDashboard);
    wireDeleteButtons(recentContainer, initDashboard);
  }

  function renderEnrollmentChart(students) {
    var line = document.getElementById('chartLine');
    var area = document.getElementById('chartArea');
    var labels = document.getElementById('chartLabels');
    if (!line || !area || !labels) return;
    var end = new Date();
    var months = [];
    for (var offset = 5; offset >= 0; offset -= 1) {
      var month = new Date(end.getFullYear(), end.getMonth() - offset, 1);
      months.push({ date: month, count: 0 });
    }
    students.forEach(function (student) {
      var joined = new Date((student.joined || '') + 'T00:00:00');
      months.forEach(function (item) {
        if (joined.getFullYear() === item.date.getFullYear() && joined.getMonth() === item.date.getMonth()) item.count += 1;
      });
    });
    var running = 0;
    var values = months.map(function (item) { running += item.count; return running; });
    var max = Math.max(10, Math.ceil(Math.max.apply(null, values.concat([1])) / 10) * 10);
    var points = values.map(function (value, index) {
      var x = index * 128;
      var y = 205 - ((value / max) * 180);
      return { x: x, y: y };
    });
    var path = points.map(function (point, index) { return (index ? 'L' : 'M') + point.x.toFixed(1) + ' ' + point.y.toFixed(1); }).join(' ');
    line.setAttribute('d', path);
    area.setAttribute('d', path + ' V220 H0 Z');
    labels.innerHTML = months.map(function (item) { return '<span>' + item.date.toLocaleDateString('en-US', { month: 'short' }) + '</span>'; }).join('');
  }

  function initChartMarker() {
    var marker = document.getElementById('chartMarker');
    var svg = marker && marker.ownerSVGElement;
    var line = svg && svg.querySelector('.chart-line');
    if (!marker || !svg || !line || marker.dataset.ready) return;
    marker.dataset.ready = 'true';
    function moveMarker(clientX) {
      var bounds = svg.getBoundingClientRect();
      var x = Math.max(0, Math.min(640, ((clientX - bounds.left) / bounds.width) * 640));
      var point = line.getPointAtLength(line.getTotalLength() * (x / 640));
      marker.setAttribute('cx', x.toFixed(1));
      marker.setAttribute('cy', point.y.toFixed(1));
      marker.setAttribute('aria-valuenow', Math.round(x));
    }
    marker.addEventListener('pointerdown', function (event) {
      marker.setPointerCapture(event.pointerId);
      moveMarker(event.clientX);
    });
    marker.addEventListener('pointermove', function (event) {
      if (marker.hasPointerCapture(event.pointerId)) moveMarker(event.clientX);
    });
    marker.addEventListener('keydown', function (event) {
      var x = Number(marker.getAttribute('cx')) + (event.key === 'ArrowLeft' ? -12 : event.key === 'ArrowRight' ? 12 : 0);
      if (x !== Number(marker.getAttribute('cx'))) {
        event.preventDefault();
        var bounds = svg.getBoundingClientRect();
        moveMarker(bounds.left + (Math.max(0, Math.min(640, x)) / 640) * bounds.width);
      }
    });
  }

  function initStudentsPage() {
    var container = document.getElementById('studentsList');
    if (!container) return;
    var search = document.getElementById('studentSearch');
    var statusFilter = document.getElementById('statusFilter');
    var classFilter = document.getElementById('classFilter');
    var count = document.getElementById('resultCount');
    var paginationInfo = document.getElementById('paginationInfo');
    function render() {
      var query = (search ? search.value : '').toLowerCase().trim();
      var status = statusFilter ? statusFilter.value : 'All statuses';
      var className = classFilter ? classFilter.value : 'All education types';
      var filtered = readStudents().filter(function (student) {
        var text = (student.firstName + ' ' + student.lastName + ' ' + student.email + ' ' + student.id).toLowerCase();
        return (!query || text.indexOf(query) !== -1) && (status === 'All statuses' || student.status === status) && (className === 'All education types' || student.className === className);
      });
      container.innerHTML = filtered.length ? filtered.map(renderStudentRow).join('') : '<tr><td colspan="6" class="empty-state">No matching students found.</td></tr>';
      if (count) count.textContent = filtered.length + ' result' + (filtered.length === 1 ? '' : 's');
      if (paginationInfo) paginationInfo.textContent = 'Showing ' + filtered.length + ' of ' + readStudents().length + ' students';
      wireCredentialButtons(container, render);
      wireDeleteButtons(container, render);
    }
    [search, statusFilter, classFilter].forEach(function (element) { if (element) element.addEventListener('input', render); });
    render();
  }

  function nextStudentId() {
    var highest = readStudents().reduce(function (number, student) { var match = String(student.id).match(/(\d+)$/); return Math.max(number, match ? Number(match[1]) : 1000); }, 1000);
    return 'STU-' + String(highest + 1);
  }

  function initAddStudentPage() {
    var form = document.getElementById('studentForm');
    if (!form) return;
    var photoInput = document.getElementById('photoInput');
    var preview = document.getElementById('photoPreview');
    var photoData = '';
    if (photoInput && preview) photoInput.addEventListener('change', function () {
      var file = photoInput.files && photoInput.files[0];
      if (!file) return;
      if (file.size > 2000000) { showToast('Photo must be smaller than 2 MB.', 'error'); photoInput.value = ''; return; }
      var reader = new FileReader();
      reader.addEventListener('load', function () { photoData = reader.result; preview.innerHTML = '<img src="' + reader.result + '" alt="Selected student photo">'; });
      reader.readAsDataURL(file);
    });
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var required = form.querySelectorAll('[required]');
      var valid = true;
      required.forEach(function (field) {
        var error = field.parentElement.querySelector('.error-text');
        if (!field.value.trim()) { field.classList.add('invalid'); if (error) error.textContent = 'This field is required.'; valid = false; } else { field.classList.remove('invalid'); if (error) error.textContent = ''; }
      });
      var email = form.querySelector('[name="email"]');
      if (email && email.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) { email.classList.add('invalid'); email.parentElement.querySelector('.error-text').textContent = 'Enter a valid email address.'; valid = false; }
      if (!valid) { showToast('Please complete the highlighted fields.', 'error'); return; }
      var data = Object.fromEntries(new FormData(form).entries());
      var students = readStudents();
      if (students.some(function (student) { return (student.username || '').toLowerCase() === data.username.trim().toLowerCase(); })) {
        showToast('That student username is already in use.', 'error');
        return;
      }
      students.unshift({ id: nextStudentId(), firstName: data.firstName.trim(), lastName: data.lastName.trim(), email: data.email.trim(), phone: data.phone.trim(), className: data.className, gender: data.gender, joined: data.joined || new Date().toISOString().slice(0, 10), status: data.status || 'Active', notes: data.notes || '', photo: photoData, username: data.username.trim(), password: data.password });
      saveStudents(students);
      showToast('Student added successfully.', 'success');
      window.setTimeout(function () { window.location.href = 'students.html'; }, 650);
    });
    form.querySelectorAll('input, select, textarea').forEach(function (field) { field.addEventListener('input', function () { field.classList.remove('invalid'); var error = field.parentElement.querySelector('.error-text'); if (error) error.textContent = ''; }); });
  }

  function initSettings() {
    var settings = readSettings();
    if (settings.theme === 'dark') document.body.classList.add('dark-mode');
    document.body.classList.toggle('compact-table', Boolean(settings.compact));
    document.querySelectorAll('[data-theme]').forEach(function (button) {
      button.classList.toggle('active', button.getAttribute('data-theme') === settings.theme);
      button.addEventListener('click', function () { settings.theme = button.getAttribute('data-theme'); saveSettings(settings); document.body.classList.toggle('dark-mode', settings.theme === 'dark'); document.querySelectorAll('[data-theme]').forEach(function (item) { item.classList.toggle('active', item === button); }); showToast('Theme preference saved.', 'success'); });
    });
    document.querySelectorAll('[data-setting]').forEach(function (button) {
      var key = button.getAttribute('data-setting');
      button.classList.toggle('on', Boolean(settings[key]));
      button.addEventListener('click', function () { settings[key] = !settings[key]; button.classList.toggle('on', settings[key]); document.body.classList.toggle('compact-table', key === 'compact' && settings[key]); saveSettings(settings); showToast('Setting updated.', 'success'); });
    });
    var tabCopy = {
      general: ['General settings', 'Manage the way your dashboard behaves.'],
      appearance: ['Appearance', 'Choose the theme and visual preferences for your workspace.'],
      notifications: ['Notifications', 'Control helpful browser updates and reminders.'],
      data: ['Data & privacy', 'Manage stored records and reset local workspace data.']
    };
    var tabs = document.querySelectorAll('[data-settings-tab]');
    var title = document.getElementById('settingsTitle');
    var description = document.getElementById('settingsDescription');
    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        var selected = tab.getAttribute('data-settings-tab');
        tabs.forEach(function (item) { item.classList.toggle('active', item === tab); });
        document.querySelectorAll('[data-settings-section]').forEach(function (section) {
          section.hidden = section.getAttribute('data-settings-section') !== selected && !(selected === 'general' && section.getAttribute('data-settings-section') === 'notifications');
        });
        if (title) title.textContent = tabCopy[selected][0];
        if (description) description.textContent = tabCopy[selected][1];
      });
    });
    var reset = document.getElementById('resetData');
    if (reset) reset.addEventListener('click', function () {
      confirmDelete({ name: 'sample student and teacher data' }, function () {
        saveStudents(fallbackStudents);
        saveCollection(TEACHERS_KEY, fallbackTeachers);
        [REQUESTS_KEY, REPORTS_KEY, ATTENDANCE_KEY, HOMEWORK_KEY].forEach(function (key) { localStorage.setItem(key, '[]'); });
        showToast('Sample student and teacher data restored.', 'success');
        window.setTimeout(function () { window.location.reload(); }, 500);
      }, 'local data');
    });
  }

  function initTeacherForm() {
    var form = document.getElementById('teacherForm');
    if (!form) return;
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var data = Object.fromEntries(new FormData(form).entries());
      if (!data.name.trim() || !data.email.trim() || !data.subject) {
        showToast('Please complete the teacher details.', 'error');
        return;
      }
      var teachers = readCollection(TEACHERS_KEY, fallbackTeachers);
      var usernameTaken = teachers.some(function (teacher) { return teacher.username === data.username.trim(); });
      if (usernameTaken) {
        showToast('That teacher username is already in use.', 'error');
        return;
      }
      if (data.password.length < 6) {
        showToast('Teacher password must be at least 6 characters.', 'error');
        return;
      }
      teachers.unshift({ id: 'TCH-' + String(Date.now()).slice(-4), name: data.name.trim(), email: data.email.trim(), subject: data.subject, username: data.username.trim(), password: data.password, status: 'Active' });
      saveCollection(TEACHERS_KEY, teachers);
      showToast('Teacher added successfully.', 'success');
      window.setTimeout(function () { window.location.href = 'teachers.html'; }, 500);
    });
  }

  function actionButtons(type, id, status) {
    if (status !== 'Pending') return statusMarkup(status);
    return '<span class="request-actions"><button class="button button-approve" type="button" data-review-type="' + type + '" data-review-id="' + id + '">Approve</button><button class="button button-reject" type="button" data-review-type="' + type + '" data-review-id="' + id + '">Reject</button></span>';
  }

  function initTeachersPage() {
    var container = document.getElementById('teachersList');
    if (!container) return;
    function render() {
      var currentSession = readSession();
      var canDelete = currentSession && currentSession.role === 'admin';
      var records = readCollection(TEACHERS_KEY, fallbackTeachers);
      container.innerHTML = records.length ? records.map(function (teacher) {
      return '<tr><td><div class="student-cell"><span class="student-avatar">' + escapeHtml(initials({ firstName: teacher.name, lastName: '' })) + '</span><div><div class="student-name">' + escapeHtml(teacher.name) + '</div><div class="student-email">' + escapeHtml(teacher.email) + '</div></div></div></td><td>' + escapeHtml(teacher.id) + '</td><td>' + escapeHtml(teacher.username || 'Not assigned') + '</td><td>' + escapeHtml(teacher.subject) + '</td><td>' + statusMarkup(teacher.status) + '</td><td>' + (canDelete ? '<button class="row-action" type="button" data-delete-teacher-id="' + escapeHtml(teacher.id) + '" aria-label="Delete teacher">Delete</button>' : '') + '</td></tr>';
    }).join('') : '<tr><td colspan="6" class="empty-state">No teachers found.</td></tr>';
      container.querySelectorAll('[data-delete-teacher-id]').forEach(function (button) {
        button.addEventListener('click', function () {
          var current = readCollection(TEACHERS_KEY, fallbackTeachers);
          var teacher = current.find(function (item) { return item.id === button.getAttribute('data-delete-teacher-id'); });
          if (!teacher) return;
          confirmDelete(teacher, function () {
            saveCollection(TEACHERS_KEY, current.filter(function (item) { return item.id !== teacher.id; }));
            render();
            showToast('Teacher deleted.', 'success');
          }, 'teacher');
        });
      });
    }
    render();
  }

  function initReviewPage(type) {
    var container = document.getElementById(type + 'List');
    if (!container) return;
    var key = type === 'requests' ? REQUESTS_KEY : REPORTS_KEY;
    var fallback = type === 'requests' ? fallbackRequests : fallbackReports;
    function render() {
      var records = readCollection(key, fallback);
      container.innerHTML = records.length ? records.map(function (record) {
        var title = record.subject || record.title;
        return '<tr><td><strong>' + escapeHtml(record.id) + '</strong></td><td>' + escapeHtml(record.teacher) + '</td><td><div class="student-name">' + escapeHtml(title) + '</div><div class="student-email">' + escapeHtml(record.details) + '</div></td><td>' + formatDate(record.date) + '</td><td>' + actionButtons(type, record.id, record.status) + '</td></tr>';
      }).join('') : '<tr><td colspan="5" class="empty-state">No ' + type + ' found.</td></tr>';
      container.querySelectorAll('[data-review-id]').forEach(function (button) {
        button.addEventListener('click', function () {
          var records = readCollection(key, fallback);
          var record = records.find(function (item) { return item.id === button.getAttribute('data-review-id'); });
          if (!record) return;
          record.status = button.classList.contains('button-approve') ? 'Approved' : 'Rejected';
          saveCollection(key, records);
          render();
          showToast(type.slice(0, -1) + ' ' + record.status.toLowerCase() + '.', 'success');
        });
      });
    }
    render();
  }

  function initSignIn() {
    var form = document.getElementById('signInForm');
    if (!form) return;
    var existingSession = readSession();
    if (existingSession) window.location.replace(existingSession.role === 'student' ? 'student-dashboard.html' : 'index.html');
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var username = form.elements.username.value.trim();
      var password = form.elements.password.value;
      var role = form.elements.role ? form.elements.role.value : 'admin';
      var account = readAccount();
      var error = document.getElementById('authError');
      if (role === 'admin' && username === account.username && password === account.password) {
        localStorage.setItem(SESSION_KEY, JSON.stringify({ role: 'admin', name: account.name || 'Admin' }));
        window.location.replace('index.html');
      } else if (role === 'teacher') {
        var teacher = readCollection(TEACHERS_KEY, fallbackTeachers).find(function (item) {
          return item.username === username && item.password === password && (item.status || 'Active') === 'Active';
        });
        if (teacher) {
          localStorage.setItem(SESSION_KEY, JSON.stringify({ role: 'teacher', id: teacher.id, name: teacher.name }));
          window.location.replace('index.html');
        } else if (error) {
          error.textContent = 'Incorrect teacher username or password.';
        }
      } else if (role === 'student') {
        var student = readStudents().find(function (item) {
          return item.username === username && item.password === password && (item.status || 'Active') === 'Active';
        });
        if (student) {
          localStorage.setItem(SESSION_KEY, JSON.stringify({ role: 'student', id: student.id, name: student.firstName + ' ' + student.lastName }));
          window.location.replace('student-dashboard.html');
        } else if (error) {
          error.textContent = 'Incorrect student username or password.';
        }
      } else if (error) {
        error.textContent = 'Incorrect username or password.';
      }
    });
  }

  function setCurrentDate() {
    var date = new Date();
    var text = date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
    var element = document.getElementById('todayDate');
    var dashboardDate = document.getElementById('dashboardDate');
    if (element) element.textContent = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    if (dashboardDate) dashboardDate.textContent = text;
  }

  function applyProductName() {
    var productName = 'Student Management System';
    document.title = document.title.replace(/Studently/g, productName);
    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    var node;
    while ((node = walker.nextNode())) {
      if (node.nodeValue.indexOf('Studently') !== -1) node.nodeValue = node.nodeValue.replace(/Studently/g, productName);
    }
  }

  function initTeacherDashboard() {
    var session = readSession();
    if (!session || session.role !== 'teacher') return;
    var teacherTools = document.getElementById('teacherTools');
    if (teacherTools) teacherTools.style.display = 'grid';
    var welcome = document.getElementById('teacherWelcome');
    var dashboardWelcome = document.getElementById('dashboardWelcome');
    if (welcome) welcome.textContent = 'Welcome, ' + session.name;
    if (dashboardWelcome) dashboardWelcome.textContent = 'Welcome, ' + session.name;
    var requestForm = document.getElementById('teacherRequestForm');
    var reportForm = document.getElementById('teacherReportForm');
    function submitTeacherRecord(form, type) {
      if (!form) return;
      form.addEventListener('submit', function (event) {
        event.preventDefault();
        var data = Object.fromEntries(new FormData(form).entries());
        var records = readCollection(type === 'request' ? REQUESTS_KEY : REPORTS_KEY, type === 'request' ? fallbackRequests : fallbackReports);
        records.unshift({ id: (type === 'request' ? 'REQ-' : 'RPT-') + String(Date.now()).slice(-4), teacher: session.name, subject: data.subject, title: data.title, details: data.details, date: new Date().toISOString().slice(0, 10), status: 'Pending' });
        saveCollection(type === 'request' ? REQUESTS_KEY : REPORTS_KEY, records);
        form.reset();
        showToast((type === 'request' ? 'Request' : 'Report') + ' sent to the administrator.', 'success');
      });
    }
    submitTeacherRecord(requestForm, 'request');
    submitTeacherRecord(reportForm, 'report');
    var homeworkForm = document.getElementById('homeworkForm');
    if (homeworkForm) homeworkForm.addEventListener('submit', function (event) {
      event.preventDefault();
      var data = Object.fromEntries(new FormData(homeworkForm).entries());
      var homework = readCollection(HOMEWORK_KEY, []);
      homework.unshift({ id: 'HW-' + String(Date.now()).slice(-5), title: data.title, subject: data.subject, details: data.details, className: data.className, dueDate: data.dueDate, teacher: session.name, date: new Date().toISOString().slice(0, 10) });
      saveCollection(HOMEWORK_KEY, homework);
      homeworkForm.reset();
      showToast('Homework assigned to the selected class.', 'success');
    });

    var attendanceList = document.getElementById('attendanceList');
    var absentList = document.getElementById('absentList');
    var classFilter = document.getElementById('teacherClassFilter');
    var dateInput = document.getElementById('attendanceDate');
    if (attendanceList && absentList && classFilter && dateInput) {
    dateInput.value = new Date().toISOString().slice(0, 10);
    function renderAttendance() {
      var date = dateInput.value;
      var selectedClass = classFilter.value;
      var students = readStudents().filter(function (student) {
        return selectedClass === 'All education types' || student.className === selectedClass;
      });
      var records = readCollection(ATTENDANCE_KEY, []);
      attendanceList.innerHTML = students.length ? students.map(function (student) {
        var record = records.find(function (item) { return item.date === date && item.studentId === student.id; });
        var status = record ? record.status : 'Not marked';
        return '<tr><td><div class="student-cell">' + studentAvatar(student, 0) + '<div><div class="student-name">' + escapeHtml(student.firstName + ' ' + student.lastName) + '</div><div class="student-email">' + escapeHtml(student.id) + '</div></div></div></td><td>' + escapeHtml(student.className) + '</td><td>' + statusMarkup(status) + '</td><td><span class="attendance-actions"><button class="button button-approve" type="button" data-attendance="Present" data-student-id="' + escapeHtml(student.id) + '">Present</button><button class="button button-reject" type="button" data-attendance="Absent" data-student-id="' + escapeHtml(student.id) + '">Absent</button></span></td></tr>';
      }).join('') : '<tr><td colspan="4" class="empty-state">No students found for this class.</td></tr>';
      absentList.innerHTML = students.filter(function (student) {
        var record = records.find(function (item) { return item.date === date && item.studentId === student.id; });
        return record && record.status === 'Absent';
      }).map(function (student) {
        return '<li><strong>' + escapeHtml(student.firstName + ' ' + student.lastName) + '</strong><span>' + escapeHtml(student.className) + ' · ' + escapeHtml(student.id) + '</span></li>';
      }).join('') || '<li class="empty-state">No absent students recorded.</li>';
      attendanceList.querySelectorAll('[data-attendance]').forEach(function (button) {
        button.addEventListener('click', function () {
          var current = readCollection(ATTENDANCE_KEY, []);
          var existing = current.find(function (item) { return item.date === date && item.studentId === button.getAttribute('data-student-id'); });
          if (existing) existing.status = button.getAttribute('data-attendance');
          else current.push({ date: date, studentId: button.getAttribute('data-student-id'), status: button.getAttribute('data-attendance'), teacher: session.name });
          saveCollection(ATTENDANCE_KEY, current);
          renderAttendance();
          showToast('Attendance updated.', 'success');
        });
      });
    }

    classFilter.addEventListener('change', renderAttendance);
    dateInput.addEventListener('change', renderAttendance);
    renderAttendance();
    }

    var examStudent = document.getElementById('examStudent');
    var examForm = document.getElementById('examMarkForm');
    if (!examStudent || !examForm) return;
    function renderExamStudents() {
      examStudent.innerHTML = readStudents().map(function (student) {
        return '<option value="' + escapeHtml(student.id) + '">' + escapeHtml(student.firstName + ' ' + student.lastName + ' — ' + student.className) + '</option>';
      }).join('');
    }
    renderExamStudents();
    examForm.addEventListener('submit', function (event) {
      event.preventDefault();
      var data = Object.fromEntries(new FormData(examForm).entries());
      if (Number(data.marks) > Number(data.maxMarks)) {
        showToast('Marks obtained cannot exceed maximum marks.', 'error');
        return;
      }
      var students = readStudents();
      var student = students.find(function (item) { return item.id === data.studentId; });
      if (!student) return;
      student.examMarks = student.examMarks || [];
      student.examMarks.push({ exam: data.exam, subject: data.subject, marks: Number(data.marks), maxMarks: Number(data.maxMarks), date: new Date().toISOString().slice(0, 10), teacher: session.name });
      saveStudents(students);
      examForm.reset();
      renderExamStudents();
      initDashboard();
      showToast('Exam mark added to the student profile.', 'success');
    });
  }

  function initStudentDashboard() {
    var session = readSession();
    if (!session || session.role !== 'student') return;
    var student = readStudents().find(function (item) { return item.id === session.id; });
    if (!student) return;
    var welcome = document.getElementById('studentWelcome');
    if (welcome) welcome.textContent = 'Welcome, ' + student.firstName + ' ' + student.lastName;
    var marks = document.getElementById('studentMarks');
    var attendance = document.getElementById('studentAttendance');
    var homework = document.getElementById('studentHomework');
    if (marks) marks.innerHTML = (student.examMarks || []).map(function (mark) { return '<tr><td>' + escapeHtml(mark.exam) + '</td><td>' + escapeHtml(mark.subject) + '</td><td>' + mark.marks + ' / ' + mark.maxMarks + '</td><td>' + formatDate(mark.date) + '</td></tr>'; }).join('') || '<tr><td colspan="4" class="empty-state">No exam marks yet.</td></tr>';
    if (attendance) attendance.innerHTML = readCollection(ATTENDANCE_KEY, []).filter(function (item) { return item.studentId === student.id; }).sort(function (a, b) { return b.date.localeCompare(a.date); }).map(function (item) { return '<tr><td>' + formatDate(item.date) + '</td><td>' + statusMarkup(item.status) + '</td></tr>'; }).join('') || '<tr><td colspan="2" class="empty-state">No attendance recorded yet.</td></tr>';
    if (homework) homework.innerHTML = readCollection(HOMEWORK_KEY, []).filter(function (item) { return item.className === student.className; }).map(function (item) { return '<li><strong>' + escapeHtml(item.title) + '</strong><span>' + escapeHtml(item.subject) + ' · Due ' + formatDate(item.dueDate) + '<br>' + escapeHtml(item.details) + '</span></li>'; }).join('') || '<li class="empty-state">No homework assigned.</li>';
  }

  document.addEventListener('DOMContentLoaded', function () {
    applyProductName();
    if (!protectPage()) return;
    var settings = readSettings();
    if (settings.theme === 'dark') document.body.classList.add('dark-mode');
    document.body.classList.toggle('compact-table', Boolean(settings.compact));
    wireGlobalActions();
    initEducationOptions();
    setCurrentDate();
    initDashboard();
    initStudentsPage();
    initAddStudentPage();
    initSettings();
    initTeacherForm();
    initTeachersPage();
    initReviewPage('requests');
    initReviewPage('reports');
    initSignIn();
    initTeacherDashboard();
    if (document.body.getAttribute('data-page') === 'student-dashboard') {
      var studentSession = readSession();
      var currentStudent = studentSession && readStudents().find(function (item) { return item.id === studentSession.id; });
      if (currentStudent) {
        var studentWelcome = document.getElementById('studentWelcome');
        if (studentWelcome) studentWelcome.textContent = 'Welcome, ' + currentStudent.firstName + ' ' + currentStudent.lastName;
        var studentMarks = document.getElementById('studentMarks');
        var studentAttendance = document.getElementById('studentAttendance');
        var studentHomework = document.getElementById('studentHomework');
        if (studentMarks) studentMarks.innerHTML = (currentStudent.examMarks || []).map(function (mark) { return '<tr><td>' + escapeHtml(mark.exam) + '</td><td>' + escapeHtml(mark.subject) + '</td><td>' + mark.marks + ' / ' + mark.maxMarks + '</td><td>' + formatDate(mark.date) + '</td></tr>'; }).join('') || '<tr><td colspan="4" class="empty-state">No exam marks yet.</td></tr>';
        if (studentAttendance) studentAttendance.innerHTML = readCollection(ATTENDANCE_KEY, []).filter(function (item) { return item.studentId === currentStudent.id; }).map(function (item) { return '<tr><td>' + formatDate(item.date) + '</td><td>' + statusMarkup(item.status) + '</td></tr>'; }).join('') || '<tr><td colspan="2" class="empty-state">No attendance recorded yet.</td></tr>';
        if (studentHomework) studentHomework.innerHTML = readCollection(HOMEWORK_KEY, []).filter(function (item) { return item.className === currentStudent.className; }).map(function (item) { return '<li><strong>' + escapeHtml(item.title) + '</strong><span>' + escapeHtml(item.subject) + ' · Due ' + formatDate(item.dueDate) + '<br>' + escapeHtml(item.details) + '</span></li>'; }).join('') || '<li class="empty-state">No homework assigned.</li>';
      }
    }
  });
}());
