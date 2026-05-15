import { showToast } from '../utils/helpers.js';

export class Navbar {
  private themeToggle: HTMLElement;
  private mobileMenuToggle: HTMLElement;
  private sidebar: HTMLElement;
  private searchInput: HTMLInputElement;

  constructor() {
    this.themeToggle = document.getElementById('themeToggle') as HTMLElement;
    this.mobileMenuToggle = document.getElementById('mobileMenuToggle') as HTMLElement;
    this.sidebar = document.getElementById('sidebar') as HTMLElement;
    this.searchInput = document.getElementById('globalSearch') as HTMLInputElement;

    this.init();
  }

  private init() {
    // Theme toggle
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
      document.body.setAttribute('data-theme', 'dark');
      this.updateThemeIcon('dark');
      const toggleSetting = document.getElementById('darkModeToggle') as HTMLInputElement;
      if (toggleSetting) toggleSetting.checked = true;
    }

    this.themeToggle.addEventListener('click', () => {
      this.toggleTheme();
    });

    const settingsToggle = document.getElementById('darkModeToggle') as HTMLInputElement;
    const sidebarToggle = document.getElementById('themeToggleCheckbox') as HTMLInputElement;
    
    const handleThemeChange = (e: Event) => {
      if ((e.target as HTMLInputElement).checked) {
        this.setTheme('dark');
      } else {
        this.setTheme('light');
      }
    };

    if (settingsToggle) settingsToggle.addEventListener('change', handleThemeChange);
    if (sidebarToggle) sidebarToggle.addEventListener('change', handleThemeChange);

    // Mobile menu toggle
    this.mobileMenuToggle.addEventListener('click', () => {
      this.sidebar.classList.toggle('active');
    });

    // Close sidebar when clicking outside on mobile
    document.addEventListener('click', (e) => {
      if (window.innerWidth <= 768) {
        if (!this.sidebar.contains(e.target as Node) && !this.mobileMenuToggle.contains(e.target as Node)) {
          this.sidebar.classList.remove('active');
        }
      }
    });

    // Notification
    const notifBtn = document.getElementById('notificationBtn');
    if (notifBtn) {
      notifBtn.addEventListener('click', () => {
        showToast('No new notifications', 'info');
      });
    }

    // Global search
    if (this.searchInput) {
      this.searchInput.addEventListener('keyup', (e) => {
        if (e.key === 'Enter') {
          const query = this.searchInput.value;
          if (query) {
            window.location.hash = '#employees';
            setTimeout(() => {
              const filterName = document.getElementById('filterName') as HTMLInputElement;
              if (filterName) {
                filterName.value = query;
                filterName.dispatchEvent(new Event('input'));
              }
            }, 100);
          }
        }
      });
    }
  }

  private toggleTheme() {
    const isDark = document.body.getAttribute('data-theme') === 'dark';
    this.setTheme(isDark ? 'light' : 'dark');
  }

  private setTheme(theme: 'light' | 'dark') {
    const settingsToggle = document.getElementById('darkModeToggle') as HTMLInputElement;
    const sidebarToggle = document.getElementById('themeToggleCheckbox') as HTMLInputElement;

    if (theme === 'dark') {
      document.body.setAttribute('data-theme', 'dark');
      localStorage.setItem('theme', 'dark');
      this.updateThemeIcon('dark');
      if (settingsToggle) settingsToggle.checked = true;
      if (sidebarToggle) sidebarToggle.checked = true;
    } else {
      document.body.removeAttribute('data-theme');
      localStorage.setItem('theme', 'light');
      this.updateThemeIcon('light');
      if (settingsToggle) settingsToggle.checked = false;
      if (sidebarToggle) sidebarToggle.checked = false;
    }
  }

  private updateThemeIcon(theme: 'light' | 'dark') {
    const icon = this.themeToggle.querySelector('.theme-icon');
    if (icon) {
      icon.textContent = theme === 'dark' ? '☀️' : '🌙';
    }
  }
}
