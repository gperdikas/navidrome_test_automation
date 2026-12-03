import {Page, Locator} from '@playwright/test';

export class HeaderPage {
    readonly page: Page;
    
    // Define locators
    readonly header: any;
    readonly openMenuButton: any;
    readonly closeMenuButton: any;
    readonly title: any;
    readonly refreshButton: any;
    readonly nowPlayingButton: any;
    readonly activityButton: Locator;
    readonly settingsButton: any;
    readonly albumMenuTitle: any;
    readonly artistsMenuTitle: any;
    readonly songsMenuTitle: any;
    readonly radiosMenuTitle: any;
    readonly playlistsMenuTitle: any;
    readonly albumMenuText: any;
    readonly nowPlayingInfoBox: any;
    readonly uptimeInfoBox: any;
    readonly foldersScannedInfoBox: any;
    readonly scanInfoBox: any;
    readonly activityPopover: any;
    readonly settingsPopover: any;
    readonly userInfoBox: Locator;
    readonly personalInfoBox: any;
    readonly usersInfoBox: any;
    readonly playersInfoBox: any;
    readonly transcodingsInfoBox: any;
    readonly librariesInfoBox: any;
    readonly missingFilesInfoBox: any;
    readonly aboutInfoBox: any;
    readonly logoutInfoBox: any;
    readonly allIntoAlbums: any;
    readonly randomIntoAlbums: any;
    readonly favouritesIntoAlbums: any;
    readonly topIntoAlbums: any;
    readonly recAddedIntoAlbums: any;
    readonly recPlayedIntoAlbums: any;
    readonly mostIntoAlbums: any;
    readonly usernameInfoBox: any;
    readonly playlistsListButton: Locator;


    constructor(page: Page) {
        this.page = page;
        this.header = page.locator('header.MuiPaper-root');
        this.openMenuButton = page.getByRole('button', {name: 'Open menu'});    
        this.closeMenuButton = page.getByRole('button', {name: 'Close menu'});  
        this.title = page.locator('#react-admin-title');    
        this.refreshButton = page.locator('button[aria-label="Refresh"]');
        this.nowPlayingButton = page.locator('button[aria-label="Now Playing"]');
        this.activityButton = page.locator('button:has(svg[data-testid^="activity-"])');      
        this.settingsButton = page.locator('button[aria-label="Settings"]');
        this.albumMenuTitle = page.getByText('Albums', { exact: true });
        this.artistsMenuTitle = page.locator('a', {hasText: 'Artists'});
        this.songsMenuTitle = page.locator('a', {hasText: 'Songs'});
        this.radiosMenuTitle = page.locator('a', {hasText: 'Radios'});
        this.playlistsMenuTitle = page.getByRole('menuitem').filter({hasText: 'Playlists'}).filter({ hasNotText: 'Shared' });
        this.playlistsListButton = page.getByRole('menuitem').filter({ hasText: 'Playlists' }).filter({ hasNotText: 'Shared' }).getByRole('button').last();
        this.nowPlayingInfoBox = page.locator('#now-playing-title');
        this.activityPopover = page.locator('.MuiPopover-paper .MuiCard-root');
        this.uptimeInfoBox = this.activityPopover.getByText('Server Uptime');
        this.foldersScannedInfoBox = this.activityPopover.getByText('Total Folders Scanned');
        this.scanInfoBox = this.activityPopover.locator('button[title="Quick"]');
        this.settingsPopover = page.locator('.MuiPaper-root.MuiPopover-paper').filter({ hasText: 'Logout'});
        this.personalInfoBox = this.settingsPopover.getByText('Personal');
        this.userInfoBox = this.settingsPopover.getByRole('menuitem', { name: 'User'});
        this.playersInfoBox = this.settingsPopover.getByText('Players');
        this.transcodingsInfoBox = this.settingsPopover.getByText('Transcoding');
        this.librariesInfoBox = this.settingsPopover.getByText('Libraries');
        this.missingFilesInfoBox = this.settingsPopover.getByText('Missing Files'); 
        this.aboutInfoBox = this.settingsPopover.getByRole('menuitem', { name: 'About' });
        this.logoutInfoBox = this.settingsPopover.getByText('Logout');
        this.allIntoAlbums = page.locator('a', {hasText: 'All'});
        this.randomIntoAlbums = page.locator('a', {hasText: 'Random'});
        this.favouritesIntoAlbums = page.locator('a', {hasText: 'Favourites'});
        this.topIntoAlbums = page.locator('a', {hasText: 'Top Rated'});
        this.recAddedIntoAlbums = page.locator('a', {hasText: 'Recently Added'});
        this.recPlayedIntoAlbums = page.locator('a', {hasText: 'Recently Played'});
        this.mostIntoAlbums = page.locator('a', {hasText: 'Most Played'});
        
        const usernameAllCapitals = process.env.TEST_USERNAME!.toUpperCase();
        this.usernameInfoBox = page.getByText(usernameAllCapitals);
    }

    // Define actions
    // Go to page
    async goto() {
        await this.page.goto('/');
    }

    // Open menu
    async openMenuTitles() {
        await this.openMenuButton.or(this.closeMenuButton).waitFor();
        const openMenuButtonVisible = await this.openMenuButton.isVisible();
        if (openMenuButtonVisible) {
            await this.openMenuButton.click();
        }
        await this.openMenuButton.waitFor({state: 'hidden'});
    }

    // Close menu
    async closeMenuTitles() {
        await this.openMenuButton.or(this.closeMenuButton).waitFor();
        const openMenuButtonVisible = await this.openMenuButton.isVisible();
        if (openMenuButtonVisible) {} else {
            await this.closeMenuButton.click();
        }
        await this.openMenuButton.waitFor({state: 'visible'});
    }

    // Opens 'Albums'
    async openAlbumMenu() {
        const albumsOpen = await this.allIntoAlbums.isVisible();
        if (!albumsOpen) {
            await this.albumMenuTitle.click();
        }
    } 

    // Close 'Albums'
    async closeAlbumMenu() {
        const albumsOpen = await this.allIntoAlbums.isVisible();
        if (albumsOpen) {
            await this.albumMenuTitle.click();
            await this.albumMenuTitle.waitFor({state: 'hidden'});
        }
    }

    // Click refresh button
    async clickRefresh() {
        await this.refreshButton.click();
    }
    
    // Click Now playing button
    async clickNowPlaying() {
        await this.nowPlayingButton.click();
    }
    
    // Click Activity button
    async clickActivity() {
        await this.activityButton.click();
    }
    
    // Click Settings button
        async clickSettings() {
        await this.settingsButton.click();
    }
}