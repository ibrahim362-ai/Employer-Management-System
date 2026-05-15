export class Sidebar {
  private sidebar: HTMLElement;
  private toggleBtn: HTMLElement;
  private navLinks: NodeListOf<HTMLElement>;
  private pages: NodeListOf<HTMLElement>;

  constructor() {
    this.sidebar = document.getElementById('sidebar') as HTMLElement;
    this.toggleBtn = document.getElementById('sidebarToggle') as HTMLElement;
    this.navLinks = document.querySelectorAll('.nav-link');
    this.pages = document.querySelectorAll('.page');

    this.init();
  }

  private init() {
    this.toggleBtn.addEventListener('click', () => {
      this.sidebar.classList.toggle('collapsed');
    });

    this.navLinks.forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const targetPage = link.getAttribute('data-page');
        if (targetPage) {
          this.navigateTo(targetPage);
        }
      });
    });

    // Handle hash change
    window.addEventListener('hashchange', () => {
      const hash = window.location.hash.substring(1);
      if (hash) {
        this.navigateTo(hash);
      }
    });

    // Set initial page
    const initialHash = window.location.hash.substring(1);
    if (initialHash) {
      this.navigateTo(initialHash);
    }
  }

  navigateTo(pageId: string) {
    // Update active link
    this.navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('data-page') === pageId) {
        link.classList.add('active');
      }
    });

    // Update active page
    this.pages.forEach(page => {
      page.classList.remove('active');
      if (page.id === `${pageId}-page`) {
        page.classList.add('active');
      }
    });

    // Update URL hash without jumping
    history.pushState(null, '', `#${pageId}`);

    // Change title
    const titles: Record<string, string> = {
      'dashboard': 'Dashboard',
      'employees': 'Employee Management',
      'add-employee': 'Add Employee',
      'employee-detail': 'Employee Detail',
      'documents': 'Documents',
      'settings': 'Settings'
    };

    const titleEl = document.querySelector('.page-title');
    if (titleEl && titles[pageId]) {
      titleEl.textContent = titles[pageId];
    }
  }
}
