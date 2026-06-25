// Authentication and User Management
class AuthManager {
  constructor() {
    this.loginForm = document.getElementById('loginForm');
    this.message = document.getElementById('message');
    this.loginPage = document.getElementById('loginPage');
    this.homePage = document.getElementById('homePage');
    this.logoutBtn = document.getElementById('logoutBtn');
    this.leaderboardBtn = document.getElementById('leaderboardBtn');
    this.welcomeMessage = document.getElementById('welcomeMessage');
    this.userDetails = document.getElementById('userDetails');

    this.init();
  }

  init() {
    // Login form submission
    this.loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      this.handleLogin();
    });

    // Logout functionality
    this.logoutBtn.addEventListener('click', () => {
      this.handleLogout();
    });

    // Leaderboard functionality
    this.leaderboardBtn.addEventListener('click', () => {
      this.handleLeaderboard();
    });

    // Check if user is already logged in on page load
    this.checkExistingLogin();
  }

  handleLogin() {
    const formData = {
      code: document.getElementById('code').value,
      fullName: document.getElementById('fullName').value,
      class: document.getElementById('class').value,
      school: document.getElementById('school').value
    };
    
    this.message.textContent = `Xin chào ${formData.fullName}! Đang chuyển hướng...`;
    this.message.style.color = '#28a745';
    this.message.classList.add('show');
    
    localStorage.setItem('userData', JSON.stringify(formData));
    
    setTimeout(() => {
      this.showHomePage(formData);
    }, 1500);
  }

  handleLogout() {
    localStorage.removeItem('userData');
    this.showLoginPage();
  }

  handleLeaderboard() {
    window.open('leaderboard.html', '_blank');
  }

  showHomePage(userData) {
    this.loginPage.style.display = 'none';
    this.homePage.style.display = 'block';
    
    this.welcomeMessage.textContent = `Chào mừng, ${userData.fullName}!`;
    this.userDetails.textContent = `Lớp: ${userData.class} | Trường: ${userData.school}`;
  }

  showLoginPage() {
    this.homePage.style.display = 'none';
    const quizContainer = document.getElementById('quizContainer');
    if (quizContainer) {
      quizContainer.style.display = 'none';
    }
    this.loginPage.style.display = 'block';
    
    this.loginForm.reset();
    this.message.textContent = '';
    this.message.classList.remove('show');
  }

  checkExistingLogin() {
    const savedUserData = localStorage.getItem('userData');
    if (savedUserData) {
      const userData = JSON.parse(savedUserData);
      this.showHomePage(userData);
    }
  }

  getUserData() {
    const savedUserData = localStorage.getItem('userData');
    return savedUserData ? JSON.parse(savedUserData) : null;
  }
}

// Initialize auth manager when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  window.authManager = new AuthManager();
});
