# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: register.spec.js >> Register Page Suite >> [REG-001] Verify register page elements are visible for worker role
- Location: tests\register.spec.js:16:5

# Error details

```
TypeError: Cannot read properties of null (reading 'goto')
```

# Test source

```ts
  1  | class BasePage {
  2  |   constructor(page) {
  3  |     this.page = page;
  4  |     this.baseURL = 'http://localhost:3000';
  5  |   }
  6  | 
  7  |   async navigate(url) {
> 8  |     await this.page.goto(url);
     |                     ^ TypeError: Cannot read properties of null (reading 'goto')
  9  |   }
  10 | 
  11 |   /**
  12 |    * Clear the persisted session (localStorage 'user' key).
  13 |    * Ensures the page is on the app origin first — calling page.evaluate
  14 |    * on about:blank throws a SecurityError.
  15 |    */
  16 |   async clearSession() {
  17 |     if (!this.page.url().startsWith(this.baseURL)) {
  18 |       await this.page.goto(`${this.baseURL}/`);
  19 |     }
  20 |     await this.page.evaluate(() => localStorage.removeItem('user'));
  21 |   }
  22 | 
  23 |   /**
  24 |    * Client-side route navigation via history.pushState + popstate.
  25 |    *
  26 |    * WHY THIS EXISTS: Vite's dev-server proxy matches by prefix —
  27 |    * '/admin-dashboard' starts with '/admin', so a hard page.goto() to
  28 |    * /admin-dashboard gets proxied to the FastAPI backend (which has no
  29 |    * such route) and returns {"detail":"Not Found"} instead of index.html.
  30 |    * The app uses BrowserRouter, so /admin-dashboard is a CLIENT-SIDE route.
  31 |    * Pushing the new path onto history and dispatching 'popstate' is what
  32 |    * react-router's history v5 listens for to re-render with the new route —
  33 |    * no network request is made, so the proxy never sees it.
  34 |    */
  35 |   async clientSideNavigate(path) {
  36 |     await this.page.evaluate((p) => {
  37 |       window.history.pushState({}, '', p);
  38 |       window.dispatchEvent(new PopStateEvent('popstate'));
  39 |     }, path);
  40 |   }
  41 | }
  42 | 
  43 | export default BasePage;
  44 | 
```