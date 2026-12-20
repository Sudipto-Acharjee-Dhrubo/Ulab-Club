// ULAB Club Membership - Client-side static web app logic
(function () {
  const CLUBS = [
    {
      id: 1,
      name: 'ULAB Computer Club',
      description: 'Tech talks, hackathons, and workshops',
      logo: './images/ucpc logo.png'
    },
    {
      id: 2,
      name: 'ULAB Debate Club',
      description: 'Debate practice and tournaments',
      logo: './images/Screenshot 2025-08-30 230921.jpg'
    },
    {
      id: 3,
      name: 'ULAB Photography Club',
      description: 'Photo walks, exhibitions, and tutorials',
      logo: './images/uapc logo edit(3) - Md. Mahinur Hasan (192011101).png'
    }
  ];

  const SLIDESHOW_IMAGES = [
    './images/2222.jpeg',
    './images/488493048_1217561443702228_8513169703201219345_n.jpg',
    './images/497589450_1258362872959723_6216860577255493752_n.jpg',
    './images/465892507_8978449168865974_7025289894063229431_n.jpg'
  ];

  const STUDENTS_KEY = 'ulab_club_students';
  const SESSION_KEY = 'ulab_club_session';

  function getStudents() {
    try {
      return JSON.parse(localStorage.getItem(STUDENTS_KEY) || '[]');
    } catch {
      return [];
    }
  }

  function saveStudents(students) {
    localStorage.setItem(STUDENTS_KEY, JSON.stringify(students));
  }

  function getSessionEmail() {
    return localStorage.getItem(SESSION_KEY);
  }

  function setSessionEmail(email) {
    localStorage.setItem(SESSION_KEY, email);
  }

  function clearSession() {
    localStorage.removeItem(SESSION_KEY);
  }

  function getCurrentStudent() {
    const email = getSessionEmail();
    if (!email) return null;
    return getStudents().find((s) => s.email.toLowerCase() === email.toLowerCase()) || null;
  }

  function getClubById(clubId) {
    return CLUBS.find((c) => c.id === Number(clubId)) || null;
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str ?? '';
    return div.innerHTML;
  }

  function renderNav(activePage) {
    const nav = document.getElementById('siteNav');
    if (!nav) return;

    const student = getCurrentStudent();
    if (student) {
      nav.innerHTML = `
        <a href="index.html" class="${activePage === 'home' ? 'active' : ''}">Home</a>
        <a href="dashboard.html" class="${activePage === 'dashboard' ? 'active' : ''}">Dashboard</a>
        <a href="#" id="logoutLink">Logout</a>
      `;
      const logoutLink = document.getElementById('logoutLink');
      if (logoutLink) {
        logoutLink.addEventListener('click', (e) => {
          e.preventDefault();
          clearSession();
          window.location.href = 'index.html';
        });
      }
    } else {
      nav.innerHTML = `
        <a href="index.html" class="${activePage === 'home' ? 'active' : ''}">Home</a>
        <a href="login.html" class="${activePage === 'login' ? 'active' : ''}">Login</a>
        <a href="register.html" class="btn-nav ${activePage === 'register' ? 'active' : ''}">Register</a>
      `;
    }
  }

  function initSlideshow() {
    if (!document.body.classList.contains('has-slideshow')) return;
    let index = 0;
    function applySlide() {
      document.body.style.setProperty('--bg-image', `url('${SLIDESHOW_IMAGES[index]}')`);
      index = (index + 1) % SLIDESHOW_IMAGES.length;
    }
    applySlide();
    setInterval(applySlide, 5000);
  }

  function initHomePage() {
    const statusBox = document.getElementById('membershipStatus');
    const clubsGrid = document.getElementById('clubsGrid');
    if (!clubsGrid) return;

    const student = getCurrentStudent();
    if (statusBox) {
      if (student && student.clubId) {
        const club = getClubById(student.clubId);
        statusBox.className = 'card success';
        statusBox.innerHTML = `
          <h3>Your Membership</h3>
          <p>Welcome back, <strong>${escapeHtml(student.name)}</strong>! You are a member of <strong>${escapeHtml(club ? club.name : 'a ULAB club')}</strong> since ${escapeHtml(student.joinedAt)}.</p>
          <div class="actions">
            <a class="btn" href="dashboard.html">View Dashboard</a>
          </div>
        `;
      } else if (student) {
        statusBox.className = 'card info';
        statusBox.innerHTML = `
          <h3>Welcome, ${escapeHtml(student.name)}</h3>
          <p>You have not joined a club yet. Pick one of the clubs below to get started!</p>
          <div class="actions">
            <a class="btn" href="dashboard.html">Go to Dashboard</a>
          </div>
        `;
      } else {
        statusBox.className = 'card info';
        statusBox.innerHTML = `
          <h3>Join a ULAB Club</h3>
          <p>You are not logged in yet. Create an account and pick a club to become a member!</p>
          <div class="actions">
            <a class="btn" href="register.html">Register Now</a>
            <a class="btn outline" href="login.html">Login</a>
          </div>
        `;
      }
    }

    clubsGrid.innerHTML = CLUBS.map((club) => `
      <article class="card club-card">
        <div>
          <div class="club-header">
            <img src="${escapeHtml(club.logo)}" alt="${escapeHtml(club.name)} Logo" class="club-logo">
            <h2>${escapeHtml(club.name)}</h2>
          </div>
          <p class="club-desc">${escapeHtml(club.description)}</p>
        </div>
        <div class="actions">
          <a class="btn outline" href="register.html?club=${club.id}">Join this club</a>
        </div>
      </article>
    `).join('');
  }

  function showErrors(container, errors) {
    if (!container) return;
    if (!errors.length) {
      container.hidden = true;
      container.innerHTML = '';
      return;
    }
    container.hidden = false;
    container.innerHTML = `<ul>${errors.map((err) => `<li>${escapeHtml(err)}</li>`).join('')}</ul>`;
  }

  function initRegisterPage() {
    const form = document.getElementById('registerForm');
    if (!form) return;

    const clubSelect = document.getElementById('club_id');
    const errorBox = document.getElementById('registerErrors');
    const params = new URLSearchParams(window.location.search);
    const preselectedClub = Number(params.get('club') || 0);

    CLUBS.forEach((club) => {
      const opt = document.createElement('option');
      opt.value = String(club.id);
      opt.textContent = club.name;
      if (club.id === preselectedClub) opt.selected = true;
      clubSelect.appendChild(opt);
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('name').value.trim();
      const email = document.getElementById('email').value.trim();
      const password = document.getElementById('password').value;
      const clubId = Number(clubSelect.value);

      const errors = [];
      if (!name) errors.push('Full name is required.');
      if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) errors.push('A valid email is required.');
      if (!password || password.length < 6) errors.push('Password must be at least 6 characters.');
      if (!clubId || !getClubById(clubId)) errors.push('Please choose a club.');

      if (errors.length) {
        showErrors(errorBox, errors);
        return;
      }

      const students = getStudents();
      const existingIndex = students.findIndex((s) => s.email.toLowerCase() === email.toLowerCase());
      const now = new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });

      if (existingIndex !== -1) {
        const existing = students[existingIndex];
        if (existing.password !== password) {
          showErrors(errorBox, ['An account with this email already exists and the password is incorrect.']);
          return;
        }
        if (existing.clubId) {
          showErrors(errorBox, ['This student already has a club membership (one club per student). Please login to view your dashboard.']);
          return;
        }
        existing.clubId = clubId;
        existing.joinedAt = now;
        students[existingIndex] = existing;
      } else {
        students.push({
          name,
          email,
          password,
          clubId,
          createdAt: now,
          joinedAt: now
        });
      }

      saveStudents(students);
      setSessionEmail(email);
      window.location.href = 'dashboard.html';
    });
  }

  function initLoginPage() {
    if (getCurrentStudent()) {
      window.location.href = 'dashboard.html';
      return;
    }

    const form = document.getElementById('loginForm');
    if (!form) return;
    const errorBox = document.getElementById('loginErrors');

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = document.getElementById('email').value.trim();
      const password = document.getElementById('password').value;

      const student = getStudents().find((s) => s.email.toLowerCase() === email.toLowerCase());
      if (!student || student.password !== password) {
        showErrors(errorBox, ['Invalid email or password.']);
        return;
      }

      setSessionEmail(student.email);
      window.location.href = 'dashboard.html';
    });
  }

  function initDashboardPage() {
    const profileBox = document.getElementById('profileDetails');
    const clubBox = document.getElementById('clubDetails');
    if (!profileBox || !clubBox) return;

    const student = getCurrentStudent();
    if (!student) {
      window.location.href = 'login.html';
      return;
    }

    profileBox.innerHTML = `
      <p><strong>Name:</strong> ${escapeHtml(student.name)}</p>
      <p><strong>Email:</strong> ${escapeHtml(student.email)}</p>
      <p><strong>Account Created:</strong> ${escapeHtml(student.createdAt)}</p>
    `;

    const club = student.clubId ? getClubById(student.clubId) : null;
    if (club) {
      clubBox.innerHTML = `
        <div class="club-header">
          <img src="${escapeHtml(club.logo)}" alt="${escapeHtml(club.name)} Logo" class="club-logo">
          <div>
            <strong>${escapeHtml(club.name)}</strong>
            <div class="muted">Member since ${escapeHtml(student.joinedAt)}</div>
          </div>
        </div>
        <p>${escapeHtml(club.description)}</p>
        <div class="actions">
          <button type="button" class="btn danger" id="leaveClubBtn">Leave Club</button>
        </div>
      `;

      const leaveBtn = document.getElementById('leaveClubBtn');
      if (leaveBtn) {
        leaveBtn.addEventListener('click', () => {
          const students = getStudents();
          const idx = students.findIndex((s) => s.email.toLowerCase() === student.email.toLowerCase());
          if (idx !== -1) {
            students[idx].clubId = null;
            students[idx].joinedAt = null;
            saveStudents(students);
            initDashboardPage();
          }
        });
      }
    } else {
      clubBox.innerHTML = `
        <p>You have not joined a club yet.</p>
        <div class="actions">
          <a class="btn" href="index.html">Browse Clubs</a>
        </div>
      `;
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    const page = document.body.dataset.page || '';
    const yearEl = document.getElementById('currentYear');
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());

    renderNav(page);
    initSlideshow();

    if (page === 'home') initHomePage();
    if (page === 'register') initRegisterPage();
    if (page === 'login') initLoginPage();
    if (page === 'dashboard') initDashboardPage();
  });
})();
