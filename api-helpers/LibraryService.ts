import { APIResponse, request } from '@playwright/test';
import { BaseApi } from './BaseApi';

const format = 'json';
const version = '1.8.0';
const client = 'nd-test-framework';

export class LibraryService extends BaseApi {
    async startScan(username: string, token: string, salt: string): Promise<APIResponse>{
        this.apiContext = await request.newContext({
            baseURL: this.baseURL
        });
        const response = await this.apiContext.get('/rest/startScan', {
            params: {
                u: username,
                t: token,
                s: salt,
                f: format,
                v: version,
                c: client
            }
        });
        return response;
    }

    async getScanStatus(username: string, token: string, salt: string): Promise<APIResponse>{
        this.apiContext = await request.newContext({
            baseURL: this.baseURL
        });
        const response = await this.apiContext.get('/rest/getScanStatus', {
            params: {
                u: username,
                t: token,
                s: salt,
                f: format,
                v: version,
                c: client
            }
        });
        return response;
    }
}