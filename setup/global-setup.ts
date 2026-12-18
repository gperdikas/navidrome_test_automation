import {chromium, FullConfig, expect} from '@playwright/test';
import * as dotenv from 'dotenv';
import * as fs from 'fs';
import {AuthService} from '../api-helpers/AuthService';
import {LibraryService} from '../api-helpers/LibraryService';
import {UserService} from '../api-helpers/UserService';

dotenv.config();

async function loginAndSaveState(
  username: string,
  password: string,
  tokenPath: string,
  authPath: string
) {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  
  await page.goto(process.env.BASE_URL || 'http://localhost:4533');
  await page.locator('input[name="username"]').fill(username);
  await page.locator('input[name="password"]').fill(password);
  const responsePromise = page.waitForResponse(
    response => response.url().includes('/auth/login') && response.status() === 200
  );
  await page.locator('button[type="submit"]').click();

  const response = await responsePromise;
  const responseBody = await response.json();
  const token = responseBody.token;
  fs.writeFileSync(tokenPath, JSON.stringify({ token }));
  await page.waitForURL(`${process.env.BASE_URL}/**`);  
  await page.context().storageState({ path: authPath });
  await browser.close();
}

async function globalSetup(config: FullConfig) {
  
  // create admin
  const authService = new AuthService();
  const adminResponse = await authService.createAdmin(process.env.TEST_USERNAME!, process.env.TEST_PASSWORD!);
  if (adminResponse.status() !== 200) {
    throw new Error('createAdmin fails with status ' + adminResponse.status())
  };
  const adminResponseBody = await adminResponse.json();
  const adminToken = adminResponseBody.token;
  const adminSubsonicToken = adminResponseBody.subsonicToken;
  const adminSubsonicSalt = adminResponseBody.subsonicSalt;
  await authService.dispose();

  // call scan and check scan
  const libraryService = new LibraryService();
  const startScanResponse = await libraryService.startScan(process.env.TEST_USERNAME!, adminSubsonicToken, adminSubsonicSalt);
  if (startScanResponse.status() !== 200) {
    throw new Error('startScan fails with status ' + startScanResponse.status())
  };
  await expect.poll(async () => {
    const getScanStatusResponse = await libraryService.getScanStatus(process.env.TEST_USERNAME!, adminSubsonicToken, adminSubsonicSalt);
    const scanResponseBody = await getScanStatusResponse.json();
    return scanResponseBody['subsonic-response'].scanStatus.scanning;
  }, {timeout: 30000}).toBe(false);
  await libraryService.dispose();

  // call create user for user1
  const userService = new UserService();
  const createUser1Response = await userService.createUser(false, 'testUser1', process.env.NADM_USER_TEST1!, process.env.NADM_PSW_TEST1!, 'nonadmin1@nonadmin.com', adminToken);
  if (createUser1Response.status() !== 200) {
    throw new Error('createUser for user1 failed with status ' + createUser1Response.status())
  };

  // call create user for user2
  const createUser2Response = await userService.createUser(false, 'testUser2', process.env.NADM_USER_TEST2!, process.env.NADM_PSW_TEST2!, 'nonadmin2@nonadmin.com', adminToken);
  if (createUser2Response.status() !== 200) {
    throw new Error('createUser for user2 failed with status ' + createUser2Response.status())
  };
  await userService.dispose();

  await loginAndSaveState(process.env.TEST_USERNAME! , process.env.TEST_PASSWORD! , 'admin-api-token.json' , 'admin-auth.json');
  await loginAndSaveState(process.env.NADM_USER_TEST1! , process.env.NADM_PSW_TEST1! , 'api-token.json' , 'auth.json');
  await loginAndSaveState(process.env.NADM_USER_TEST2! , process.env.NADM_PSW_TEST2! , 'api-token-user2.json' , 'auth2.json');

}

export default globalSetup;