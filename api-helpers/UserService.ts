import { APIResponse, request } from '@playwright/test';
import { BaseApi } from './BaseApi';

export class UserService extends BaseApi {
    async createUser(isAdmin: boolean, name: string, username: string, password: string, email: string, token: string): Promise<APIResponse> {
        this.apiContext = await request.newContext({
            baseURL: this.baseURL,
            extraHTTPHeaders: {
                'x-nd-authorization': 'Bearer ' + token,
            }
        });
        const response = await this.apiContext.post('/api/user', {
            data: {
                isAdmin: isAdmin,
                userName: username,
                password: password,
                email: email,
                name: name
            },
        });
        return response;
    }
}