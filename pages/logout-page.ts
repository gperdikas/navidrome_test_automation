import {Page} from '@playwright/test';

export class LogoutPage {
    readonly page: Page;
    
    // Define locators
    readonly settingsIcon: any;
    readonly logoutButton: any;
    
    constructor(page: Page) {
        this.page = page;
        this.settingsIcon = page.locator('button[title="Settings"]');
        this.logoutButton = page.getByRole('menuitem', { name: 'Logout', exact: true });
    }

    // Define actions
    // Go to page
    async goto() {
        await this.page.goto('/');
    }

    // Login
    async logout() {
        await this.settingsIcon.click();
        await this.logoutButton.click();
    }
}