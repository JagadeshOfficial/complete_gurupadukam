/* ============================================================
   GURUPADUKAM — SPA ROUTER & VIEW SWITCHING
   ============================================================ */

class Router {
  constructor() {
    this.routes = {};
    this.currentScreen = null;
    this.history = [];

    window.addEventListener('popstate', (e) => {
      if (e.state && e.state.screen) {
        this.navigate(e.state.screen, false);
      }
    });
  }

  addRoute(screenId, callback) {
    this.routes[screenId] = callback;
  }

  navigate(screenId, pushState = true) {
    const screenElement = document.getElementById(screenId);
    if (!screenElement) {
      console.error(`Screen ID ${screenId} not found.`);
      return;
    }

    // Hide active screen
    const activeScreen = document.querySelector('.screen.active');
    if (activeScreen) {
      activeScreen.classList.remove('active');
      activeScreen.classList.add('page-exit');
      setTimeout(() => {
        activeScreen.classList.remove('page-exit');
      }, 300);
    }

    // Show new screen
    screenElement.classList.add('active');
    screenElement.classList.add('page-enter');
    setTimeout(() => {
      screenElement.classList.remove('page-enter');
    }, 300);

    this.currentScreen = screenId;

    if (pushState) {
      this.history.push(screenId);
      window.history.pushState({ screen: screenId }, '', `#/${screenId.replace('screen-', '')}`);
    }

    // Run callback if configured
    if (this.routes[screenId]) {
      this.routes[screenId]();
    }

    // Update bottom navigation visibility and highlighted state
    this.updateNavigationUI(screenId);

    // Scroll container to top
    const content = screenElement.querySelector('.screen-content');
    if (content) content.scrollTop = 0;
  }

  goBack() {
    if (this.history.length > 1) {
      this.history.pop();
      const prev = this.history[this.history.length - 1];
      this.navigate(prev, false);
      window.history.replaceState({ screen: prev }, '', `#/${prev.replace('screen-', '')}`);
    }
  }

  updateNavigationUI(screenId) {
    const devoteeNav = document.getElementById('devotee-bottom-nav');
    const purohitNav = document.getElementById('purohit-bottom-nav');
    const merchantNav = document.getElementById('merchant-bottom-nav');
    const adminNav = document.getElementById('admin-bottom-nav');

    // Hide all navigation bars by default
    devoteeNav.classList.add('hidden');
    purohitNav.classList.add('hidden');
    merchantNav.classList.add('hidden');
    adminNav.classList.add('hidden');

    // Show relevant bottom nav depending on active screen hierarchy
    if (screenId.startsWith('screen-devotee-')) {
      devoteeNav.classList.remove('hidden');
      this.highlightNavItem(devoteeNav, screenId);
    } else if (screenId.startsWith('screen-purohit-')) {
      purohitNav.classList.remove('hidden');
      this.highlightNavItem(purohitNav, screenId);
    } else if (screenId.startsWith('screen-merchant-')) {
      merchantNav.classList.remove('hidden');
      this.highlightNavItem(merchantNav, screenId);
    } else if (screenId.startsWith('screen-admin-')) {
      adminNav.classList.remove('hidden');
      this.highlightNavItem(adminNav, screenId);
    }
  }

  highlightNavItem(navElement, screenId) {
    navElement.querySelectorAll('.nav-item').forEach(item => {
      item.classList.remove('active');
      const target = item.getAttribute('onclick')?.match(/'([^']+)'/)?.[1];
      if (target === screenId) {
        item.classList.add('active');
      }
    });
  }
}

const router = new Router();
