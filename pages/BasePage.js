class BasePage {
  constructor(page) {
    this.page = page;
    this.baseURL = 'http://localhost:3000';
  }

  async navigate(url) {
    await this.page.goto(url);
  }

  /**
   * Clear the persisted session (localStorage 'user' key).
   * Ensures the page is on the app origin first — calling page.evaluate
   * on about:blank throws a SecurityError.
   */
  async clearSession() {
    if (!this.page.url().startsWith(this.baseURL)) {
      await this.page.goto(`${this.baseURL}/`);
    }
    await this.page.evaluate(() => localStorage.removeItem('user'));
  }

  /**
   * Client-side route navigation via history.pushState + popstate.
   *
   * WHY THIS EXISTS: Vite's dev-server proxy matches by prefix —
   * '/admin-dashboard' starts with '/admin', so a hard page.goto() to
   * /admin-dashboard gets proxied to the FastAPI backend (which has no
   * such route) and returns {"detail":"Not Found"} instead of index.html.
   * The app uses BrowserRouter, so /admin-dashboard is a CLIENT-SIDE route.
   * Pushing the new path onto history and dispatching 'popstate' is what
   * react-router's history v5 listens for to re-render with the new route —
   * no network request is made, so the proxy never sees it.
   */
  async clientSideNavigate(path) {
    await this.page.evaluate((p) => {
      window.history.pushState({}, '', p);
      window.dispatchEvent(new PopStateEvent('popstate'));
    }, path);
  }
}

export default BasePage;
