import { expect, test, type Locator, type Page } from '@playwright/test';

async function enterOperationCode(dialog: Locator, value: string) {
    const cells = dialog.getByRole('textbox');
    await expect(cells).toHaveCount(6);
    await expect(cells.first()).toBeFocused();
    await expect(dialog.getByRole('button', { name: '验证并继续' })).toBeDisabled();
    await cells.first().pressSequentially(value);
    await expect(dialog.getByRole('button', { name: '验证并继续' })).toBeEnabled();
}

/** 合成数据覆盖两个门户，全部 API 在浏览器内拦截，禁止接触本机业务库。 */
export function operationMfaTests(app: 'admin' | 'merchant') {
    const admin = app === 'admin';
    const merchant = { merchantId: 'QA100', merchantName: 'QA Merchant', id: 101, merchantStatus: 1 };
    const path = admin ? '/merchant/info' : '/merchant-info/openapi-keys';
    const keys = admin ? '/admin/openapi/merchant-keys/QA100' : '/merchant/openapi/keys';

    async function open(page: Page, attempts: string[], permissions = ['*:*:*'], history = false) {
        let enabled = true;
        await page.route('**/*', async (route) => {
            const request = route.request();
            const url = new URL(request.url());
            if (!['fetch', 'xhr'].includes(request.resourceType())) return route.continue();
            const ok = (data: unknown) => route.fulfill({ json: { code: 'T200', data } });
            if (url.pathname.endsWith('/auth/me')) return ok({
                account: { accountId: 1, userId: 1, loginAccount: 'operator', realName: 'QA',
                    appCode: app.toUpperCase(), merchantId: admin ? undefined : merchant.merchantId },
                menus: [{ id: 9, menuCode: 'MerchantKeysQA', menuName: 'Merchant', menuType: 'MENU',
                    routePath: path, componentPath: admin ? 'merchant/info/index' : 'merchant-info/openapi-keys/index', children: [] }],
                roles: [], permissions, loginStatus: 'SUCCESS',
            });
            if (url.pathname.endsWith('/admin/merchants/search')) return ok({ records: [merchant], total: 1 });
            if (url.pathname.endsWith('/admin/merchants/QA100/keys')) return ok({
                ...merchant,
                keys: [
                    { keyType: 'MERCHANT_JWT', keyVersion: 'jwt-current', enabled: 1, stored: true },
                    { keyType: 'MERCHANT_JWT', keyVersion: 'jwt-older', enabled: 1, stored: true },
                    { keyType: 'MERCHANT_JWT', keyVersion: 'jwt-disabled', enabled: 0, stored: true },
                ],
            });
            if (url.pathname.endsWith(keys)) return ok({
                ...merchant, jwtKeyStatus: enabled ? 'ENABLED' : 'DISABLED', platformPayloadKeyStatus: 'ENABLED',
                merchantResponseKeyStatus: 'ENABLED', merchantResponsePrivateKeyAvailable: true,
            });
            if (url.pathname.endsWith(keys + '/status')) {
                expect(request.method()).toBe('POST');
                expect(url.searchParams.get('keyType')).toBe('JWT_KEY');
                const code = request.headers()['x-operation-code'] || '';
                attempts.push(code);
                if (!code) return route.fulfill({ status: 428, json: {
                    code: 'OPERATION_MFA', action: 'KEY_STATUS', status: 'REQUIRED', ticket: 'a'.repeat(43),
                } });
                expect(request.headers()['x-operation-ticket']).toBe('a'.repeat(43));
                expect(code).toBe('123456');
                enabled = url.searchParams.get('enabled') === 'true';
                return ok(null);
            }
            if (['/view', '/copy', '/download'].some((suffix) => url.pathname.endsWith(keys + suffix))) {
                const code = request.headers()['x-operation-code'] || '';
                const download = url.pathname.endsWith('/download');
                if (code) expect(request.headers()['x-operation-ticket']).toBe('a'.repeat(43));
                expect(url.search).not.toContain('ticket');
                expect(url.search).not.toContain('123456');
                attempts.push(code);
                if (code !== '123456') return route.fulfill({ status: 428, json: {
                    code: 'OPERATION_MFA', action: download ? 'KEY_DOWNLOAD' : url.pathname.endsWith('/copy') ? 'KEY_COPY' : 'KEY_VIEW',
                    status: code ? 'INVALID' : 'REQUIRED', ticket: 'a'.repeat(43),
                } });
                if (download) return route.fulfill({ contentType: 'application/zip', body: 'synthetic-package',
                    headers: { 'Content-Disposition': 'attachment; filename="fixture.zip"' } });
                return ok({ content: 'synthetic-preview', expireSeconds: 2 });
            }
            if (url.pathname.endsWith('/form-options')) return ok({});
            if (url.pathname.endsWith('/logs') || url.pathname.endsWith('/search')) return ok({ records: [], total: 0 });
            return ok([]);
        });
        await page.goto(path);
        if (admin) {
            await page.locator('tbody').getByRole('button', { name: /^(更多操作|More Actions)$/ }).first().click();
            await page.getByRole('menuitem', { name: history ? /^密钥$/ : /^(对接材料|Materials)$/ }).click();
            await expect(page.getByText('platformPrivateKeyPkcs8Base64', { exact: true })).toHaveCount(0);
        }
    }

    async function view(page: Page) {
        const panel = page.locator(admin ? '.secret-preview' : '.key-panel').first();
        await panel.getByRole('button', { name: admin ? /^(查看|View)$/ : /^(查看完整内容|View full value)$/ }).click();
        if (admin) await page.locator('.el-message-box .el-button--primary').click();
    }

    if (admin) {
        test('historical JWT versions show metadata only and never request current credentials', async ({ page }) => {
            const attempts: string[] = [];
            await open(page, attempts, ['*:*:*'], true);
            const cards = page.getByRole('dialog', { name: '商户 OpenAPI 密钥' }).locator('.secret-preview');
            await expect(cards).toHaveCount(3);
            await expect(cards.filter({ hasText: 'jwt-current' }).getByRole('button')).toHaveCount(3);
            for (const version of ['jwt-older', 'jwt-disabled']) {
                const card = cards.filter({ hasText: version });
                await expect(card).toBeVisible();
                await expect(card.getByRole('button')).toHaveCount(0);
            }
            expect(attempts).toEqual([]);
        });
    }

    test('status confirmation names the target and changes only the selected key', async ({ page }) => {
        const attempts: string[] = [];
        await open(page, attempts);
        const jwt = page.locator(admin ? '.secret-preview' : '.key-panel').first();
        await jwt.getByRole('button', { name: '停用密钥', exact: true }).click();
        const dialog = page.getByRole('dialog', { name: '验证本次操作' });
        await expect(dialog).toContainText('QA100');
        await expect(dialog).toContainText('停用 JWT 共享签名密钥');
        await expect(dialog).toContainText('无法通过验证');
        await enterOperationCode(dialog, '123456');
        await dialog.getByRole('button', { name: '验证并继续' }).click();
        await expect(jwt.getByRole('button', { name: '启用密钥', exact: true })).toBeVisible();
        const viewJwt = jwt.getByRole('button', { name: admin ? '查看' : '查看完整内容', exact: true });
        const kit = page.getByRole('button', { name: '下载完整接入包' });
        await expect(viewJwt).toBeDisabled();
        await expect(kit).toBeDisabled();
        await jwt.getByRole('button', { name: '启用密钥', exact: true }).click();
        await expect(dialog).toContainText('启用 JWT 共享签名密钥');
        await enterOperationCode(dialog, '123456');
        await dialog.getByRole('button', { name: '验证并继续' }).click();
        await expect(viewJwt).toBeEnabled();
        await expect(kit).toBeEnabled();
        expect(attempts).toEqual(['', '123456', '', '123456']);
    });

    test('public-only access cannot view JWT or obtain the combined kit', async ({ page }) => {
        const attempts: string[] = [];
        await open(page, attempts, admin
            ? ['merchant:info:list', 'merchant:material:view', 'merchant:material:copy', 'merchant:material:download']
            : ['merchant:openapi:key:view', 'merchant:openapi:key:copy', 'merchant:openapi:key:download']);
        const panels = page.locator(admin ? '.secret-preview' : '.key-panel');
        await expect(panels.first()).toBeVisible();
        await expect(panels.first().getByRole('button')).toHaveCount(0);
        await expect(panels.nth(1).getByRole('button').first()).toBeVisible();
        await expect(page.getByRole('button', { name: '下载完整接入包' })).toHaveCount(0);
        expect(attempts).toEqual([]);
    });

    const materials = [
        { index: 0, type: 'JWT_KEY', title: '查看 JWT 共享签名密钥', purpose: '验证签名', sensitive: true },
        { index: 1, type: 'PLATFORM_PUBLIC_KEY', title: '查看平台请求加密公钥', purpose: '加密发给平台的请求', sensitive: false },
        ...(admin ? [{
            index: 2, type: 'MERCHANT_RESPONSE_PUBLIC_KEY', title: '查看商户响应加密公钥', purpose: '平台用此公钥加密', sensitive: false,
        }] : []),
        { index: admin ? 3 : 2, type: 'MERCHANT_RESPONSE_PRIVATE_KEY', title: '查看商户响应解密私钥', purpose: '交易结果回调', sensitive: true },
    ];
    for (const entry of materials) {
        test(`material prompt identifies the merchant and purpose of ${entry.type}`, async ({ page }) => {
            const attempts: string[] = [];
            await open(page, attempts);
            const panels = page.locator(admin ? '.secret-preview' : '.key-panel');
            const dialog = page.getByRole('dialog', { name: '验证本次操作' });
            const requested = page.waitForRequest((request) =>
                request.method() === 'POST' && new URL(request.url()).pathname.endsWith(keys + '/view'));
            await panels.nth(entry.index).getByRole('button', { name: admin ? '查看' : '查看完整内容', exact: true }).click();
            if (admin && entry.sensitive) await page.locator('.el-message-box .el-button--primary').click();
            expect((await requested).postDataJSON().keyType).toBe(entry.type);
            await expect(dialog).toContainText(entry.title);
            await expect(dialog).toContainText(entry.purpose);
            await expect(dialog).toContainText('QA100');
            await expect(dialog).toContainText('QA Merchant');
            await expect(dialog).not.toContainText(/JWT_KEY|PLATFORM_PUBLIC_KEY|MERCHANT_RESPONSE_/);
            await expect(dialog.getByRole('textbox').first()).toBeFocused();
            const panel = dialog.locator('.el-dialog');
            await expect(dialog.getByRole('button', { name: '验证并继续' })).toBeDisabled();
            expect(await panel.evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
            await panel.screenshot({
                path: test.info().outputPath(`material-${entry.index}.png`), animations: 'disabled', scale: 'css',
            });
            await dialog.getByRole('button', { name: '取消' }).click();
            await expect(dialog).toBeHidden();
            expect(attempts).toEqual(['']);
        });
    }

    test('response key rotation describes the pair and its effect on callbacks', async ({ page }) => {
        const attempts: string[] = [];
        await open(page, attempts);
        const rotate = admin ? '/admin/merchants/QA100/response-key/rotate' : keys + '/rotate';
        await page.route('**' + rotate, (route) => {
            const req = route.request();
            expect(req.method()).toBe('POST');
            if (!admin) expect(req.postDataJSON().keyType).toBe('MERCHANT_RESPONSE_PRIVATE_KEY');
            attempts.push(req.headers()['x-operation-code'] || '');
            return route.fulfill({ status: 428, json: {
                code: 'OPERATION_MFA', action: admin ? 'RESPONSE_ROTATE' : 'KEY_ROTATE', status: 'REQUIRED', ticket: 'a'.repeat(43),
            } });
        });
        if (admin) await page.getByRole('button', { name: '轮换响应密钥', exact: true }).click();
        else await page.locator('.key-panel').nth(2).getByRole('button', { name: '轮换', exact: true }).click();
        await page.locator(admin ? '.el-message-box .el-button--primary' : '.merchant-confirmation-host .dialog-footer button').first().click();
        const dialog = page.getByRole('dialog', { name: '验证本次操作' });
        await expect(dialog).toContainText('商户响应密钥对');
        await expect(dialog).toContainText('原密钥对将被替换');
        await expect(dialog).toContainText('交易结果回调');
        await expect(dialog).not.toContainText('MERCHANT_RESPONSE_PRIVATE_KEY');
        await dialog.getByRole('button', { name: '取消' }).click();
        expect(attempts).toEqual(['']);
    });

    test('path and inline configuration prompts explain where the private key is stored', async ({ page }) => {
        const attempts: string[] = [];
        await open(page, attempts);
        const dialog = page.getByRole('dialog', { name: '验证本次操作' });
        for (const entry of [
            { button: '复制配置文件', title: '路径版配置文件', help: '文件路径' },
            { button: '复制文本版配置', title: '文本版配置文件', help: '直接包含' },
        ]) {
            await page.getByRole('button', { name: entry.button, exact: true }).click();
            await page.locator(admin ? '.el-message-box .el-button--primary' : '.merchant-confirmation-host .dialog-footer button').first().click();
            await expect(dialog).toContainText('复制' + entry.title);
            await expect(dialog).toContainText(entry.help);
            await expect(dialog).not.toContainText('MERCHANT_CONFIG');
            await dialog.getByRole('button', { name: '取消' }).click();
            await expect(dialog).toBeHidden();
        }
        expect(attempts).toEqual(['', '']);
    });

    test('six MFA cells support editing and paste without auto-submitting', async ({ page }) => {
        const attempts: string[] = [];
        await open(page, attempts);
        await view(page);
        const dialog = page.getByRole('dialog', { name: '验证本次操作' });
        const cells = dialog.getByRole('textbox');
        const submit = dialog.getByRole('button', { name: '验证并继续' });
        await expect(cells).toHaveCount(6);
        await expect(cells.first()).toBeFocused();
        await expect(cells.first()).toHaveAttribute('autocomplete', 'one-time-code');
        await expect(cells.last()).toHaveAccessibleName('操作者 MFA 验证码 6/6');
        await expect(cells.last()).toHaveAttribute('inputmode', 'numeric');
        const panel = dialog.locator('.el-dialog');
        await panel.screenshot({ path: test.info().outputPath('operation-mfa-empty.png'), animations: 'disabled', scale: 'css' });
        const boxes = await cells.evaluateAll((inputs) => inputs.map((el) => el.getBoundingClientRect().toJSON()));
        const bounds = await panel.evaluate((el) => el.getBoundingClientRect().toJSON());
        expect(boxes.every((box, i) => box.width > 0 && box.y === boxes[0].y &&
            box.left >= bounds.left && box.right <= bounds.right &&
            (i === 0 || boxes[i - 1].right < box.left))).toBe(true);

        await cells.first().pressSequentially('0a2');
        await expect(cells.first()).toHaveValue('0');
        await expect(cells.nth(2)).toBeFocused();
        await page.keyboard.press('Backspace');
        await expect(cells.nth(1)).toBeFocused();
        await expect(cells.nth(1)).toHaveValue('');
        await page.keyboard.press('ArrowLeft');
        await expect(cells.first()).toBeFocused();
        await page.keyboard.press('ArrowRight');
        await expect(cells.nth(1)).toBeFocused();
        await page.keyboard.press('Enter');
        await expect(submit).toBeDisabled();
        await cells.nth(1).evaluate((input) => {
            const clipboardData = new DataTransfer();
            clipboardData.setData('text/plain', '123 456');
            input.dispatchEvent(new ClipboardEvent('paste', { clipboardData, bubbles: true, cancelable: true }));
        });
        await expect(cells.first()).toHaveValue('1');
        await expect(cells.last()).toHaveValue('6');
        await expect(cells.last()).toBeFocused();
        await expect(submit).toBeEnabled();
        expect(attempts).toEqual(['']);
        await page.keyboard.press('Enter');
        await expect(page.locator('textarea:visible').first()).toHaveValue('synthetic-preview');
        expect(attempts).toEqual(['', '123456']);
    });

    test('English MFA labels are accessible and cancellation clears the next challenge', async ({ page }) => {
        const attempts: string[] = [];
        await page.addInitScript((key) => localStorage.setItem(key, 'en-US'), `acquiring_${app}_locale`);
        await open(page, attempts);
        await view(page);
        const dialog = page.getByRole('dialog', { name: 'Confirm this operation' });
        const cells = dialog.getByRole('textbox');
        await expect(cells).toHaveCount(6);
        await expect(cells.first()).toHaveAccessibleName('Your MFA code 1/6');
        await expect(dialog).toContainText('View JWT signing secret');
        await expect(dialog).toContainText('The merchant signs');
        await expect(dialog.getByRole('textbox').first()).toBeFocused();
        expect(await dialog.locator('.el-dialog').evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
        await expect(dialog).not.toContainText('JWT_KEY');
        await expect(cells.first()).toBeFocused();
        await cells.first().pressSequentially('123456');
        await dialog.getByRole('button', { name: 'Cancel' }).click();
        await expect(dialog).toBeHidden();
        await view(page);
        await expect(cells.first()).toBeFocused();
        await expect(dialog.getByRole('button', { name: 'Verify and continue' })).toBeDisabled();
        await expect(cells.first()).toHaveValue('');
        await expect(cells.last()).toHaveValue('');
        await dialog.getByRole('button', { name: 'Cancel' }).click();
        expect(attempts).toEqual(['', '']);
    });

    test('operation MFA rejects an invalid code, retries and clears the preview', async ({ page }) => {
        const attempts: string[] = [];
        await open(page, attempts);
        await view(page);
        const dialog = page.getByRole('dialog', { name: '验证本次操作' });
        await expect(dialog).toContainText('QA100');
        await expect(dialog).toContainText('查看 JWT 共享签名密钥');
        await enterOperationCode(dialog, '111111');
        await dialog.getByRole('button', { name: '验证并继续' }).click();
        await expect(dialog).toContainText('验证码错误或已使用');
        await expect.poll(() => dialog.getByRole('textbox').evaluateAll((inputs) =>
            inputs.map((el) => (el as HTMLInputElement).value))).toEqual(Array(6).fill(''));
        await enterOperationCode(dialog, '123456');
        await dialog.getByRole('button', { name: '验证并继续' }).click();
        const content = page.locator('textarea:visible').first();
        await expect(content).toHaveValue('synthetic-preview');
        const preview = page.locator(admin ? '.el-drawer:visible' : '.el-dialog:visible').filter({ has: page.locator('textarea') }).last();
        await expect(preview).toContainText('JWT 共享签名密钥');
        await expect(preview).not.toContainText('JWT_KEY');
        await expect(content).toHaveCount(0, { timeout: 5000 });
        expect(attempts).toEqual(['', '111111', '123456']);
        expect(await page.evaluate(() => JSON.stringify([localStorage, sessionStorage]))).not.toContain('synthetic-preview');
    });

    test('the preview copy button clears plaintext and starts a separate authorized copy', async ({ page }) => {
        const attempts: string[] = [];
        await open(page, attempts);
        await view(page);
        const dialog = page.getByRole('dialog', { name: '验证本次操作' });
        await enterOperationCode(dialog, '123456');
        await dialog.getByRole('button', { name: '验证并继续' }).click();
        const content = page.locator('textarea:visible').first();
        await expect(content).toHaveValue('synthetic-preview');
        await page.locator(admin ? '.el-drawer:visible' : '.el-dialog:visible').filter({ has: page.locator('textarea') })
            .last().getByRole('button', { name: '复制', exact: true }).last().click();
        await page.locator(admin ? '.el-message-box .el-button--primary' : '.merchant-confirmation-host .dialog-footer button').first().click();
        await expect(dialog).toContainText('复制 JWT 共享签名密钥');
        await expect(content).toHaveCount(0);
        await dialog.getByRole('button', { name: '取消' }).click();
        expect(attempts).toEqual(['', '123456', '']);
    });

    test('operation MFA cancel never executes the requested operation', async ({ page }) => {
        const attempts: string[] = [];
        await open(page, attempts);
        await view(page);
        const dialog = page.getByRole('dialog', { name: '验证本次操作' });
        await dialog.getByRole('button', { name: '取消' }).click();
        await expect(dialog).toBeHidden();
        expect(attempts).toEqual(['']);
    });

    test('one explicit operation confirmation downloads the complete kit', async ({ page }) => {
        const attempts: string[] = [];
        await open(page, attempts);
        await page.getByRole('button', { name: '下载完整接入包' }).click();
        await page.locator(admin ? '.el-message-box .el-button--primary' : '.merchant-confirmation-host .dialog-footer button').first().click();
        const dialog = page.getByRole('dialog', { name: '验证本次操作' });
        await expect(dialog).toContainText('下载完整接入包');
        await expect(dialog).toContainText('响应解密私钥');
        await expect(dialog).not.toContainText('SDK_KIT');
        await enterOperationCode(dialog, '123456');
        const downloading = page.waitForEvent('download');
        await dialog.getByRole('button', { name: '验证并继续' }).click();
        const file = await downloading;
        expect(await file.failure()).toBeNull();
        await file.delete();
        expect(attempts).toEqual(['', '123456']);
    });
}
