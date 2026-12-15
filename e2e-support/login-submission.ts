import { expect, test, type Page } from '@playwright/test';

/** 使用虚构凭据和拦截接口验证登录交互，禁止向真实认证服务提交测试凭据。 */
export function loginSubmissionTests(app: 'admin' | 'merchant') {
    for (const input of ['password', 'captcha'] as const) {
        test(`one Enter in ${input} submits once without a duplicate warning`, async ({ page }) => {
            const state = await setupLogin(page, app);
            await fillCredentials(page, app);
            const form = credentialForm(page, app);
            await (input === 'password' ? form.locator('input[type="password"]') : captchaInput(page, app)).press('Enter');
            await expectCompleted(page, app, state);
            expect(state.loginRequests).toBe(1);
            expect(state.captchaRequests).toBe(1);
        });
    }

    test('clicking the login button submits once', async ({ page }) => {
        const state = await setupLogin(page, app);
        await fillCredentials(page, app);
        await credentialForm(page, app).locator('button[type="submit"], button.el-button--primary').click();
        await expectCompleted(page, app, state);
        expect(state.loginRequests).toBe(1);
        expect(state.captchaRequests).toBe(1);
        await page.screenshot({ path: test.info().outputPath('login-completed.png') });
    });

    test('rapid form submissions are ignored while validation or login is pending', async ({ page }) => {
        const state = await setupLogin(page, app);
        await fillCredentials(page, app);
        await submitRepeatedly(credentialForm(page, app));
        await expectCompleted(page, app, state);
        expect(state.loginRequests).toBe(1);
        expect(state.captchaRequests).toBe(1);
    });

    test('invalid credentials do not leave the form locked', async ({ page }) => {
        const state = await setupLogin(page, app);
        await fillCredentials(page, app);
        await credentialForm(page, app).locator('input[type="password"]').fill('');
        await credentialForm(page, app).evaluate((form: HTMLFormElement) => form.requestSubmit());
        await expect(page.locator(app === 'admin' ? '.el-form-item__error' : '.el-message--warning')).toBeVisible();
        expect(state.loginRequests).toBe(0);
        await fillCredentials(page, app);
        await captchaInput(page, app).press('Enter');
        await expectCompleted(page, app, state);
        expect(state.loginRequests).toBe(1);
    });

    test('failed authentication refreshes the captcha and allows retry', async ({ page }) => {
        const state = await setupLogin(page, app, { failFirst: true });
        await fillCredentials(page, app);
        await captchaInput(page, app).press('Enter');
        await expect(page.locator('.el-message--error')).toBeVisible();
        await expect.poll(() => state.captchaRequests).toBe(2);
        await expect(credentialForm(page, app).locator('button.el-button--primary')).not.toHaveClass(/is-loading/);
        await captchaInput(page, app).fill('1234');
        await captchaInput(page, app).press('Enter');
        await expectCompleted(page, app, state);
        expect(state.loginRequests).toBe(2);
        expect(state.captchaRequests).toBe(2);
    });

    test('rapid MFA submissions verify only once and finish login', async ({ page }) => {
        const state = await setupLogin(page, app, { mfa: true });
        await fillCredentials(page, app);
        await captchaInput(page, app).press('Enter');
        const form = page.locator(app === 'admin' ? 'form.mfa-form' : 'form.merchant-mfa-form');
        await expect(form).toBeVisible();
        await expect(page).toHaveURL(/\/login(?:[?#]|$)/);
        expect(state.authenticated).toBe(false);
        await fillMfaCode(form, '123456');
        await submitRepeatedly(form);
        await expectCompleted(page, app, state);
        expect(state.loginRequests).toBe(1);
        expect(state.mfaRequests).toBe(1);
        expect(state.captchaRequests).toBe(1);
    });

    for (const binding of ['BIND_REQUIRED', 'RESET_BIND_REQUIRED'] as const) {
        test(`${binding} sends the ticket in the POST body and finishes login`, async ({ page }) => {
            const state = await setupLogin(page, app, { binding });
            await fillCredentials(page, app);
            await captchaInput(page, app).press('Enter');
            const form = page.locator(app === 'admin' ? 'form.mfa-form' : 'form.merchant-mfa-form');
            await expect(page.getByRole('img', { name: 'MFA 绑定二维码' })).toBeVisible();
            await fillMfaCode(form, '123456');
            await form.locator('button[type="submit"]').click();
            await expectCompleted(page, app, state);
            expect(state.bindInfoRequests).toBe(1);
            expect(state.mfaRequests).toBe(1);
        });
    }

    test('password recovery accepts mixed email codes then six numeric MFA cells', async ({ page }) => {
        const state = await setupLogin(page, app);
        const reset = `**/${app}/auth/password-reset`;
        await page.route(`${reset}/request`, (route) => route.fulfill({
            json: { code: 'T200', data: { requestId: 'qa-recovery', expireSeconds: 300, message: '' } },
        }));
        await page.route(`${reset}/email/verify`, (route) => {
            expect(route.request().postDataJSON().emailCode).toBe('Ab3dE6');
            return route.fulfill({ json: { code: 'T200', data: {
                nextStep: 'MFA', actionToken: 'qa-verification', expireSeconds: 300, message: '',
            } } });
        });
        await page.route(`${reset}/mfa/verify`, (route) => {
            expect(route.request().postDataJSON().totpCode).toBe('012345');
            return route.fulfill({ json: { code: 'T200', data: {
                nextStep: 'RESET_PASSWORD', actionToken: 'qa-reset', expireSeconds: 300, message: '',
            } } });
        });
        await page.goto('/forgot-password');
        const form = page.locator('form.recovery-form');
        const submit = form.locator('button[type="submit"]');
        await expect(form.locator('.captcha-row img')).toBeVisible();
        if (app === 'merchant') await form.locator('[autocomplete="organization"]').fill('QA_MERCHANT');
        await form.locator('[autocomplete="username"]').fill('qa-login-only');
        await form.locator('.captcha-row input').fill('1234');
        await submit.click();
        const email = form.locator('input[inputmode="text"]');
        await expect(email).toHaveCount(6);
        await email.first().pressSequentially('Ab3dE6');
        await submit.click();
        const cells = form.locator('input[inputmode="numeric"]');
        await expect(cells).toHaveCount(6);
        await expect(cells.first()).toHaveValue('');
        await cells.first().fill('012345');
        await expect(cells.first()).toHaveValue('0');
        await expect(cells.last()).toHaveValue('5');
        await submit.click();
        await expect(form.locator('input[type="password"]').first()).toBeVisible();
        expect(state.pageErrors).toEqual([]);
    });

    test('profile email changes show a six-cell MFA field without saving', async ({ page }) => {
        const state = await setupLogin(page, app);
        state.authenticated = true;
        await page.goto('/profile');
        const email = page.getByRole('textbox', { name: '用户邮箱' });
        await expect(email).toBeVisible();
        const original = await email.inputValue();
        await email.fill('qa-new@example.invalid');
        const cells = page.locator('.verification-code-input input[inputmode="numeric"]');
        await expect(cells).toHaveCount(6);
        await cells.first().pressSequentially('123456');
        await expect(cells.last()).toHaveValue('6');
        await email.fill(original);
        await expect(cells).toHaveCount(0);
        expect(state.pageErrors).toEqual([]);
    });

    test('legacy MFA enrollment approval is explained on the login page', async ({ page }) => {
        const state = await setupLogin(page, app, { enrollmentApprovalRequired: true });
        await fillCredentials(page, app);
        await captchaInput(page, app).press('Enter');
        await expect(page.getByText('登录需要 MFA。请联系管理员核验身份后启用或重置验证器。', { exact: true })).toBeVisible();
        await expect(page).toHaveURL(/\/login(?:[?#]|$)/);
        await expect.poll(() => state.captchaRequests).toBe(2);
        expect(state.authenticated).toBe(false);
        expect(state.bindInfoRequests).toBe(0);
    });

    test('rejected MFA shows a localized error and allows retry', async ({ page }) => {
        const state = await setupLogin(page, app, { mfa: true, failFirstMfa: true });
        await fillCredentials(page, app);
        await captchaInput(page, app).press('Enter');
        const form = page.locator(app === 'admin' ? 'form.mfa-form' : 'form.merchant-mfa-form');
        await expect(form).toBeVisible();
        const submit = form.locator('button[type="submit"]');
        await fillMfaCode(form, '111111');
        await submit.click();
        await expect(page.getByText('MFA 验证码错误、已使用或已过期。', { exact: true })).toBeVisible();
        await expect(submit).not.toHaveClass(/is-loading/);
        await expect(form).toBeVisible();
        expect(state.mfaRequests).toBe(1);
        expect(state.authenticated).toBe(false);

        await fillMfaCode(form, '222222');
        await submit.click();
        await expectCompleted(page, app, state);
        expect(state.loginRequests).toBe(1);
        expect(state.mfaRequests).toBe(2);
    });
}

async function fillMfaCode(form: ReturnType<typeof credentialForm>, code: string) {
    const digits = form.locator('input[inputmode="numeric"]');
    await expect(digits).toHaveCount(6);
    for (const [index, digit] of [...code].entries()) {
        await digits.nth(index).fill(digit);
    }
}

async function submitRepeatedly(form: ReturnType<typeof credentialForm>) {
    // 同一事件循环内重复提交，覆盖异步表单校验尚未结束的窗口。
    await form.evaluate((element: HTMLFormElement) => {
        element.requestSubmit();
        element.requestSubmit();
        element.requestSubmit();
    });
}

async function expectCompleted(page: Page, app: 'admin' | 'merchant', state: { pageErrors: string[] }) {
    await expect(page).not.toHaveURL(/\/login(?:[?#]|$)/);
    await expect(page.locator('main')).toBeVisible();
    await expect(page.locator('vite-error-overlay')).toHaveCount(0);
    const notices = await page.evaluate(() => (window as Window & {
        loginTestNotices?: { duplicate: boolean; successes: number };
    }).loginTestNotices);
    expect(notices?.duplicate, 'no duplicate-submission warning at any time').toBe(false);
    if (app === 'admin') expect(notices?.successes, 'one success notification').toBe(1);
    expect(state.pageErrors, 'no unhandled browser errors').toEqual([]);
}

function credentialForm(page: Page, app: 'admin' | 'merchant') {
    return page.locator(app === 'admin' ? 'form.login-form:not(.mfa-form)' : 'form.merchant-login-form:not(.merchant-mfa-form)');
}

function captchaInput(page: Page, app: 'admin' | 'merchant') {
    return page.locator(app === 'admin' ? '.verify-code-row input' : '.merchant-login-verify-code input');
}

async function fillCredentials(page: Page, app: 'admin' | 'merchant') {
    const form = credentialForm(page, app);
    await expect(form.locator('img')).toBeVisible();
    if (app === 'merchant') await form.locator('input').first().fill('QA_MERCHANT');
    await form.locator('input[autocomplete="username"]').fill('qa-login-only');
    await form.locator('input[type="password"]').fill('qa-not-a-real-password');
    await captchaInput(page, app).fill('1234');
}

async function setupLogin(
    page: Page,
    app: 'admin' | 'merchant',
    options: {
        failFirst?: boolean;
        mfa?: boolean;
        failFirstMfa?: boolean;
        binding?: 'BIND_REQUIRED' | 'RESET_BIND_REQUIRED';
        enrollmentApprovalRequired?: boolean;
    } = {},
) {
    const state = { loginRequests: 0, mfaRequests: 0, bindInfoRequests: 0, captchaRequests: 0, authenticated: false, pageErrors: [] as string[] };
    page.on('pageerror', (error) => state.pageErrors.push(error.message));
    const session = {
        account: { accountId: 1, userId: 1, merchantUserId: 1, merchantId: 'QA_MERCHANT',
            appCode: app.toUpperCase(), loginAccount: 'qa-login-only', realName: 'QA', status: 1 },
        roles: [], permissions: [], menus: [], loginStatus: 'SUCCESS',
    };
    await page.addInitScript((target) => localStorage.setItem(`acquiring_${target}_locale`, 'zh-CN'), app);
    await page.addInitScript(() => {
        const notices = { duplicate: false, successes: 0 };
        (window as Window & { loginTestNotices?: typeof notices }).loginTestNotices = notices;
        const seen = new WeakSet<Element>();
        new MutationObserver(() => {
            for (const message of document.querySelectorAll('.el-message')) {
                if (seen.has(message)) continue;
                if (message.textContent?.includes('操作正在处理中，请勿重复提交。')) notices.duplicate = true;
                if (message.textContent?.includes('登录成功')) notices.successes++;
                seen.add(message);
            }
        }).observe(document, { childList: true, subtree: true });
    });
    await page.route(`**/${app}/**`, (route) => route.fulfill({
        status: 200, contentType: 'application/json', body: JSON.stringify({ code: 'T200', data: null }),
    }));
    // 登录后工作台使用真实接口的空数据结构，避免无关接口空值污染登录异常断言。
    await page.route(/\/admin\/(?:merchants|system\/(?:users|login-logs|oper-logs))\/search(?:\?|$)/, (route) => route.fulfill({
        status: 200, contentType: 'application/json', body: JSON.stringify({ code: 'T200', data: { records: [], total: 0, pageNo: 1, pageSize: 5 } }),
    }));
    await page.route('**/admin/system/notice/latest*', (route) => route.fulfill({
        status: 200, contentType: 'application/json', body: JSON.stringify({ code: 'T200', data: [] }),
    }));
    await page.route(`**/${app}/auth/default-login-credential`, (route) => route.fulfill({
        status: 200, contentType: 'application/json', body: JSON.stringify({ code: 'T200', data: {} }),
    }));
    await page.route(`**/${app}/auth/me`, (route) => route.fulfill({
        status: state.authenticated ? 200 : 401, contentType: 'application/json',
        body: JSON.stringify(state.authenticated ? { code: 'T200', data: session } : { code: 'F401', message: 'Unauthenticated' }),
    }));
    await page.route(`**/${app}/auth/verify-code/send`, (route) => {
        state.captchaRequests++;
        return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ code: 'T200', data: {
            verifyCodeId: `qa-captcha-${state.captchaRequests}`,
            captchaImage: 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="120" height="40"><text x="10" y="25">QA 1234</text></svg>'),
        } }) });
    });
    await page.route(`**/${app}/auth/login`, async (route) => {
        state.loginRequests++;
        await new Promise((resolve) => setTimeout(resolve, 160));
        if (options.failFirst && state.loginRequests === 1) {
            await route.fulfill({ status: 401, contentType: 'application/json', body: JSON.stringify({ code: 'F401', message: 'QA authentication rejected' }) });
            return;
        }
        if (options.enrollmentApprovalRequired) {
            await route.fulfill({
                status: 200,
                contentType: 'application/json',
                body: JSON.stringify({ code: 'F403', message: 'mfa enrollment approval is required' }),
            });
            return;
        }
        if (options.mfa || options.binding) {
            await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ code: 'T200', data: {
                loginStatus: 'MFA_REQUIRED', mfaRequired: true,
                mfaChallengeType: options.binding || 'VERIFY_REQUIRED', loginTicket: 'qa-login-ticket', account: session.account,
            } }) });
            return;
        }
        state.authenticated = true;
        await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ code: 'T200', data: session }) });
    });
    await page.route(`**/${app}/auth/mfa/bind-info*`, async (route) => {
        state.bindInfoRequests++;
        const request = route.request();
        expect(request.method()).toBe('POST');
        expect(new URL(request.url()).search).toBe('');
        expect(request.postDataJSON()).toEqual({ loginTicket: 'qa-login-ticket' });
        await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ code: 'T200', data: {
            otpauthUri: 'otpauth://totp/QA?secret=JBSWY3DPEHPK3PXP&issuer=QA',
            accountLabel: 'qa-login-only', issuer: 'QA', digits: 6, periodSeconds: 30,
        } }) });
    });
    await page.route(`**/${app}/auth/mfa/bind-confirm`, async (route) => {
        state.mfaRequests++;
        expect(route.request().postDataJSON()).toEqual({ loginTicket: 'qa-login-ticket', totpCode: '123456' });
        state.authenticated = true;
        await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ code: 'T200', data: session }) });
    });
    await page.route(`**/${app}/auth/mfa/verify`, async (route) => {
        state.mfaRequests++;
        await new Promise((resolve) => setTimeout(resolve, 160));
        if (options.failFirstMfa && state.mfaRequests === 1) {
            await route.fulfill({
                status: 200,
                contentType: 'application/json',
                body: JSON.stringify({ code: 'F401', message: 'mfa code is invalid' }),
            });
            return;
        }
        state.authenticated = true;
        await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ code: 'T200', data: session }) });
    });
    await page.goto('/login');
    return state;
}
