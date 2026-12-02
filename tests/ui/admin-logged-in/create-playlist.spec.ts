import { test, expect } from '@playwright/test';
import { PlaylistPage } from '../../../pages/playlist-page';
import { PlaylistService } from '../../../api-helpers/PlaylistService';
import { randomString } from '../../../helpers/random-string-generator';
import { readToken } from '../../../helpers/token-reader';

test.describe('Create private playlist tests', () => {
    let playlistService: PlaylistService;
    let playlistName: string;
    let playlistId: string | null;
    let playlistIdArray: string[];
    let tokenAdmin: string;

    test.beforeAll(async ({browser}) => {
        tokenAdmin = readToken('admin-api-token.json');
    });

    test.beforeEach(async ({page}) => {
        playlistService = new PlaylistService();
        const randomStringResult = randomString();
        playlistName = `Test playlist ${Date.now()}_${randomStringResult}`;
        playlistIdArray = [];

        const playlistPage = new PlaylistPage(page);
        await playlistPage.goto();
        await playlistPage.createTestingPlaylistNotPublic(playlistName);
        playlistId = await playlistService.getPlaylistIdByName(playlistName);
        if (playlistId){
            playlistIdArray.push(playlistId);
        } else {
            throw new Error('Playlist not found after creation');
        }
    });

    test.afterEach(async () => {
    for (let i=0; i<playlistIdArray.length; i++) {
        const response = await playlistService.deletePlaylistById(playlistIdArray[i], tokenAdmin);
    }
    await playlistService.dispose();
    });

    test('Admin is able to create a private playlist', {tag: ['@loggedin', '@ui', '@admin', '@createplaylist']}, async ({page}) => {
        const playlistPage = new PlaylistPage(page);
        await playlistPage.goto();

        await expect(playlistPage.playlistsTable).toBeVisible();
        await expect(playlistPage.getPlaylistRowByName(playlistName).locator('td.column-name')).toHaveText(playlistName);
        await expect(playlistPage.getPlaylistPublicCheckbox(playlistName)).not.toBeVisible();
    });

});

test.describe('Create public playlist tests', () => {
    let playlistService: PlaylistService;
    let playlistName: string;
    let playlistId: string | null;
    let playlistIdArray: string[];
    let tokenAdmin: string;

    test.beforeAll(async ({browser}) => {
        tokenAdmin = readToken('admin-api-token.json');
    });

    test.beforeEach(async ({page}) => {
        playlistService = new PlaylistService();
        const randomStringResult = randomString();
        playlistName = `Test playlist ${Date.now()}_${randomStringResult}`;
        playlistIdArray = [];
        
        const playlistPage = new PlaylistPage(page);
        await playlistPage.goto();
        await playlistPage.createTestingPlaylistPublic(playlistName);
        playlistId = await playlistService.getPlaylistIdByName(playlistName);
        if (playlistId) {
            playlistIdArray.push(playlistId);
        } else {
            throw new Error('Playlist not found after creation');
        }
    });

    test.afterEach(async () => {
    for (let i=0; i<playlistIdArray.length; i++) {
        const response = await playlistService.deletePlaylistById(playlistIdArray[i], tokenAdmin);
    }
    await playlistService.dispose();
    });    
    
    test('Admin is able to create a public playlist', {tag: ['@loggedin', '@ui', '@admin', '@createplaylist']}, async ({page}) => {
        const playlistPage = new PlaylistPage(page);
        
        await expect(playlistPage.playlistsTable).toBeVisible();
        await expect(playlistPage.playlistName.filter({ hasText: playlistName})).toHaveText(playlistName);
        await expect(playlistPage.getPlaylistPublicCheckbox(playlistName)).toBeVisible();
    });
});