# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: ui/user-logged-in/playlist-visibility.spec.ts >> Public playlist visibility >> User public playlist is visible by other user
- Location: tests/ui/user-logged-in/playlist-visibility.spec.ts:56:5

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByRole('table').locator('tr').filter({ hasText: 'Test playlist 1796323699833_9PLxZWIVuG' })
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByRole('table').locator('tr').filter({ hasText: 'Test playlist 1796323699833_9PLxZWIVuG' }) with timeout 5000ms
  - waiting for getByRole('table').locator('tr').filter({ hasText: 'Test playlist 1796323699833_9PLxZWIVuG' })

```

```yaml
- menuitem "Albums"
- menuitem "All"
- menuitem "Random Random":
  - img "Random"
  - text: Random
- menuitem "Favourites"
- menuitem "Top Rated"
- menuitem "Recently Added"
- menuitem "Recently Played"
- menuitem "Most Played Most Played":
  - img "Most Played"
  - text: Most Played
- menuitem "Artists"
- menuitem "Songs"
- menuitem "Radios"
- menuitem "Shares"
- separator
- menuitem "Playlists Only show favourites":
  - text: Playlists
  - button "Only show favourites"
  - button:
    - img
- menuitem "Shared Playlists"
- menuitem "Test playlist 1789370804120_Bpnj4JUD7M"
- menuitem "Test playlist 1796323699833_9PLxZWIVuG"
```

# Test source

```ts
  1   | import { test, expect } from '@playwright/test';
  2   | import { PlaylistPage } from '../../../pages/playlist-page';
  3   | import { HeaderPage } from '../../../pages/header-page';
  4   | import { PlaylistService } from '../../../api-helpers/PlaylistService';
  5   | import { randomString } from '../../../helpers/random-string-generator';
  6   | import { readToken } from '../../../helpers/token-reader';
  7   | 
  8   | test.describe('Public playlist visibility', () => {
  9   |     let playlistService: PlaylistService;
  10  |     let playlistName: string;
  11  |     let playlistId: string | null;
  12  |     let playlistIdArray: string[];
  13  |     let isPublic: boolean;
  14  |     let tokenUser1: string;
  15  | 
  16  |     test.beforeAll(async ({browser}) => {
  17  |         tokenUser1 = readToken('api-token.json');
  18  |         playlistService = new PlaylistService();
  19  |         const randomStringResult = randomString();
  20  |         playlistName = `Test playlist ${Date.now()}_${randomStringResult}`;
  21  |         playlistIdArray = [];
  22  |         isPublic = true;
  23  |         await playlistService.createPlaylist(playlistName, isPublic, 'Test comment', tokenUser1);
  24  |         playlistId = await playlistService.getPlaylistIdByName(playlistName);
  25  |         if (playlistId){
  26  |             playlistIdArray.push(playlistId);
  27  |         } else {   
  28  |             throw new Error('Playlist not found after creation');
  29  |         }
  30  |     });
  31  | 
  32  |     test.afterAll(async () => {
  33  |         for (let i=0; i<playlistIdArray.length; i++) {
  34  |             const response = await playlistService.deletePlaylistById(playlistIdArray[i], tokenUser1);
  35  |             console.log(`DELETE ${playlistIdArray[i]} -> ${response?.status()}`);
  36  |         }
  37  |         await playlistService.dispose();
  38  |     });
  39  | 
  40  |     test('User public playlist is visible by Admin', {tag: ['@loggedin', '@ui', '@user', '@playlistvisibility']}, async ({browser, isMobile}) => {        
  41  |                 
  42  |         let context = await browser.newContext({storageState: 'admin-auth.json'});
  43  |         let page = await context.newPage();
  44  |         const playlistPage = new PlaylistPage(page);
  45  |         const headerPage = new HeaderPage(page);
  46  |         await playlistPage.goto();
  47  |         await headerPage.openMenuTitles();
  48  |         await playlistPage.openPlaylists(); 
  49  |         
  50  |         await expect(playlistPage.getPlaylistRowByName(playlistName)).toBeVisible();
  51  |     
  52  |         await page.close();
  53  |         await context.close();
  54  |     });
  55  | 
  56  |     test('User public playlist is visible by other user', {tag: ['@loggedin', '@ui', '@user', '@playlistvisibility']}, async ({browser, isMobile}) => {
  57  |                 
  58  |         let context = await browser.newContext({storageState: 'auth2.json'});
  59  |         let page = await context.newPage();
  60  |         const playlistPage = new PlaylistPage(page);
  61  |         const headerPage = new HeaderPage(page);
  62  |         await playlistPage.goto();
  63  |         await headerPage.openMenuTitles();
  64  |         await playlistPage.openPlaylists(); 
  65  |         
> 66  |         await expect(playlistPage.getPlaylistRowByName(playlistName)).toBeVisible();
      |                                                                       ^ Error: expect(locator).toBeVisible() failed
  67  |     
  68  |         await page.close();
  69  |         await context.close();
  70  |     });
  71  | });
  72  | 
  73  | test.describe('Private playlist visibility', () => {
  74  |     let playlistService: PlaylistService;
  75  |     let playlistName: string;
  76  |     let playlistId: string | null;
  77  |     let playlistIdArray: string[];
  78  |     let isPublic: boolean;
  79  |     let tokenUser1: string;
  80  | 
  81  |     test.beforeAll(async ({browser}) => {
  82  |         tokenUser1 = readToken('api-token.json');
  83  |         playlistService = new PlaylistService();
  84  |         const randomStringResult = randomString();
  85  |         playlistName = `Test playlist ${Date.now()}_${randomStringResult}`;
  86  |         playlistIdArray = [];
  87  |         isPublic = false;
  88  |         await playlistService.createPlaylist(playlistName, isPublic, 'Test comment', tokenUser1);
  89  |         playlistId = await playlistService.getPlaylistIdByName(playlistName);
  90  |         if (playlistId){
  91  |             playlistIdArray.push(playlistId);
  92  |         } else {
  93  |             throw new Error('Playlist not found after creation');
  94  |         }
  95  |     });
  96  | 
  97  |     test.afterAll(async () => {
  98  |         for (let i=0; i<playlistIdArray.length; i++) {
  99  |             const response = await playlistService.deletePlaylistById(playlistIdArray[i], tokenUser1);
  100 |             console.log(`DELETE ${playlistIdArray[i]} -> ${response?.status()}`);
  101 |         }
  102 |         await playlistService.dispose();
  103 |     });
  104 | 
  105 |     test('User private playlist is visible by Admin', {tag: ['@loggedin', '@ui', '@user', '@playlistvisibility']}, async ({browser, isMobile}) => {
  106 |                 
  107 |         let context = await browser.newContext({storageState: 'admin-auth.json'});
  108 |         let page = await context.newPage();
  109 |         const playlistPage = new PlaylistPage(page);
  110 |         const headerPage = new HeaderPage(page);
  111 |         await playlistPage.goto();
  112 |         await headerPage.openMenuTitles();
  113 |         await playlistPage.openPlaylists(); 
  114 |         
  115 |         await expect(playlistPage.getPlaylistRowByName(playlistName)).toBeVisible();
  116 |     
  117 |         await page.close();
  118 |         await context.close();   
  119 |     });
  120 | 
  121 |     test('User private playlist is not visible by other users', {tag: ['@loggedin', '@ui', '@user', '@playlistvisibility']}, async ({browser, isMobile}) => {
  122 |     
  123 |         let context = await browser.newContext({storageState: 'auth2.json'});
  124 |         let page = await context.newPage();
  125 |         const playlistPage = new PlaylistPage(page);
  126 |         const headerPage = new HeaderPage(page);
  127 | 
  128 |         await playlistPage.goto();
  129 |         await headerPage.openMenuTitles();
  130 |         await playlistPage.openPlaylists(); 
  131 |         
  132 |         await expect(playlistPage.getPlaylistRowByName(playlistName)).not.toBeAttached();
  133 |     
  134 |         await page.close();
  135 |         await context.close();    
  136 |     });
  137 | });
  138 | 
```