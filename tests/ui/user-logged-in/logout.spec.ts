import { test, expect } from '@playwright/test';
import { LogoutPage } from '../../../pages/logout-page';

test.describe('Logout UI Tests', () => {
    let logoutPage: LogoutPage;

    test.beforeEach(async ({page}) => {
        logoutPage = new LogoutPage(page);
    });

    test('User is able to log out from Navidrome', {
        tag: ['@loggedin', '@logout'],
        annotation: {
            type: 'Issue',
            description: 'This test fails in a very low frequency (~3% of total runs) because of a known issue, already reported to maintainers (https://github.com/navidrome/navidrome/issues/6599). If it fails, rerun.'
        }
    }, async ({page, isMobile}) => {

        test.fixme(isMobile, 'This test is failing on mobile devices. Check for menu icon');

        const logoutPage = new LogoutPage(page);
        await logoutPage.goto();
        const tokenBeforeLogout = await page.evaluate(() => localStorage.getItem('token'));
        await expect(tokenBeforeLogout).not.toBeNull();

        await logoutPage.logout();
        await expect.poll(async ()=> {
            const tokenAfterLogout = await page.evaluate(() => localStorage.getItem('token'));
            return tokenAfterLogout;
        }).toBeNull();
        await expect(page).toHaveURL(/\/app\/#\/login/);
    });
});



