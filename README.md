# NAVIDROME test automation

## Live test report 
Every push to GitHub runs the whole suite and generates an Allure test report. This link shows the report from the latest run.
https://gperdikas.github.io/navidrome_test_automation/

## Why Navidrome
Navidrome is a standalone server that streams users' music collection, allowing them to browse it using a web browser. It runs in Docker, so every CI run starts on a clean state. It gives the opportunity to test UI and API cases, as well as cases with multiple users and roles (user and admin). That makes real authorization tests possible, for example whether a user is able to see other users' private playlists. Finally, I personally find it interesting to participate in an open source project related to music.

## Status
This project is actively developed and currently contains 50+ tests. For the latest results, see the live test report above.

## What is inside
- **Playwright** with **TypeScript** : the test runner and the language
- **Page Object Model** : locators and page actions kept out of the test files
- **API service layer** : API requests live here and are kept out of the test files
- **Docker** : Navidrome 0.65.0, pinned, so every run tests the same version
- **GitHub Actions** : the full suite runs on every push
- **Allure** : the test report, published automatically (see the link above)
- **Postman** : a CRUD collection for the playlist API & 2 authorization-testing collections (used for exploring)
- **Browser and Mobile coverage** : the suite runs in Chromium, at desktop size and on an emulated phone screen (Pixel 7)

## How it works
- **Page Object Model** : Each part of the app has a page file that holds its locators and methods. A spec file imports the pages it needs. Then call which locator or method needs from each imported page. That means that a locator lives on one spot, no matter on how many spots it being used. If we need to make an edit on a specific locator, then we have to do it on one spot and make it work on every place it is used.

- **Sessions** : Before any test runs, global setup logs in each test user once and saves two files for each user, the browser session, that is used by UI tests and the API token, that is used by the API tests. Instead of each test logs in, they reuse these. This disconnects the tests from the login process, so a login problem will not fail a test, that did not login. It also avoids hitting the server with back-to-back login requests.

- **Projects** : Tests are grouped by how they need to start. UI tests need three starting points, so there are the projects, logged in as admin, logged in as user, logged out. Each loads a different session file (the logged out loads none). All API tests start with reading the token that is related to each user. So, all API tests share one project. There are also 2 more projects for mobile viewport, one for mobile-user-logged-in state and one for mobile-logged-out.
- Adding a UI test : Put in the folder of the starting state it is related to (`tests/ui/admin-logged-in`, `tests/ui/user-logged-in`, `tests/ui/logged-out`)
- Adding an API test : Put it also in the related folder (`tests/api/multiple-users-paths`, `tests/api/login`)

- **Tags** : Each test is tagged (e.g. @smoke, @api), so anyone can run a slice of the suite, instead of only all of it.

- **Data cleanup** : Tests remove the data they create through the API. Every run starts on an empty Navidrome, but tests in the same run share it, so one test's leftovers can break another.

- **CI** : Every push runs the full suite against a fresh Navidrome container. Pinned version, same data every time and publishes the Allure report.

## Notable fixes
**A test that passed while testing nothing**
A 'delete playlist' test eas green. But the playlist never really gor deleted. What was happening is that the UI removed the row (what was checked by the test) but gave a 5s windows before sending the actual call, in case user wanted to undo the action. Browser was closing during this window (given that the test had ended), so the call was not happening. I fixed that by adding a wait for the response.

**The suite dirtied the database it depended on**
After a few runs passing, some tests started failing. Almost all fails had the same screenshot: the playlists' list was long enough to have results on a second page. I manually deleted all playlists and these tests were passing again, until the same happened again. So I started a full run with cleaned up playlists and when it finished, 3 playlists were left behind. To fix that, I created an API helper to use after a test that creates a playlist as test data. The helper finds the playlist by its unique id nad deleted it. 

**19 failures cause of one space**
19 tests failed in a single run. I opened the failure screenshot on one of them and saw that it was the login page, so nothing had got past authentication. The cause was a space before the `=` in `.env`, which made dotenv load no variables at all and fail.

**Cases failed cause of hidden mobile menu**
When I added a mobile project, some cases failed immediately, only when run on mobile viewport, while still passing on desktop view. The reason was that the menu had a different behavior on the 2 views, based on screen width. On desktop the menu icons were always shown, and the user could open the titles too. On mobile view the menu was totally closed, or open with titles. The fix was to open the menu before each test, but only if it was not already open.

## Bugs found in Navidrome
Bugs my tests led me to (reported to the Navidrome maintainers).
- **Missing playlist returned 500, instead of 404.** Asking for a playlist that no longer exists gave a server error instead of "not found". Reported and fixed in v0.64.1.
- **About dialog crashes when opened too early** ([#6286](https://github.com/navidrome/navidrome/issues/6286)). If About opens before the server has sent its version, the dialog crashes. Open.
- **Working token stays in the browser after logout** ([#6599](https://github.com/navidrome/navidrome/issues/6599)). Logging out while requests are still running can leave a working token in localStorage. My logout test failed about 3% of the time. Instead of adding a retry, I measured it until I found the cause. Confirmed by the maintainer. Open.

## Limitations
- **API coverage is not wide.** Currently covers login and playlist authorization. Expanding it is a priority.
- **Cleanup runs after tests, not before.** If a test crashes or the suite is stopped mid-run, the hook may not fire and the data survives. Moving cleanup to the start of a run would make it a guarantee rather than a promise.
- **Chromium browser only.** Firefox and WebKit are not covered.
- **Functional testing only.** Accessibility, security and performance testing are out of scope for now.

## Getting started
### Prerequisites
1. Node.js v22.18.0 or higher
2. Docker and Docker compose
3. Java 21 or higher (required by Allure)

### Installation
1. Clone the repository and enter the folder: `git clone https://github.com/gperdikas/navidrome_test_automation.git`\
`cd navidrome_test_automation`
2. Install dependencies: `npm ci`
3. Install playwright browsers: `npx playwright install`
4. Run:\
   `cp .env.example .env` or\
   `copy .env.example .env` for Windows Command Prompt.\
   The `.env.example` contains credentials (already filled in) for throwaway accounts. Global setup creates these accounts on an empty, local-only Navidrome at the start of every run, so any values work.

### Usage
Before **every** run, restart Navidrome so it starts empty. Global setup creates the admin, the users and the song library, and it fails if they already exist:\
`docker compose -f docker-compose.ci.yml down`\
`docker compose -f docker-compose.ci.yml up -d`\
Wait a few seconds for it to start, then run one of these:

Run the whole suite: `npm test`
Run the user logged-in UI tests: `npm run test:ui-user-logged-in`
Run the admin logged-in UI tests: `npm run test:ui-admin-logged-in`
Run the logged-out UI tests: `npm run test:ui-logged-out`
Run the API tests: `npm run test:api`
Run with a visible browser: `npm run test:headed`
Open Playwright's interactive UI mode: `npm run test:interactive`
Open the last Playwright HTML report: `npm run report`
Run the suite and open the Allure report: `npm run test:run-allure`

## Roadmap
- Expand API test coverage further
- Move data cleanup to the start of a run instead of the end
- Add k6 for baseline and load testing
- Replace the remaining fragile Material UI locators

## License 
MIT license