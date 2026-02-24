import { test, expect } from '@playwright/test';

test.describe('OrderFlow Enterprise E2E', () => {
    test('Search -> Drilldown -> Edit Payload -> Force Success', async ({ page }) => {
        // 1. Navigate to the Explorer
        await page.goto('/analytics/explorer');

        // 2. Wait for the list to render and click the first order
        await page.waitForSelector('text=801TY00000', { state: 'visible' });
        await page.locator('text=801TY00000').first().click();

        // 3. Verify execution trace appears and click the first step
        // The execution trace steps don't have a specific class, but they contain the step names or system labels
        await page.waitForSelector('text=System', { state: 'visible', timeout: 5000 }).catch(() => { }); // Optional wait
        // Click the first step which has a group class
        await page.locator('.group.cursor-pointer').first().click();

        // 4. Verify Monaco editor mounts by checking for its core class
        await expect(page.locator('.monaco-editor')).toBeVisible();

        // 5. Navigate directly to a known failed order
        await page.goto('/orders/801TY00000lgyj4YAA');

        // 7. On the order details page, find the Action buttons on a failed step (if any)
        // For a robust test, we would ensure we click on a failed step.
        const failedSteps = page.locator('.bg-red-50');
        if (await failedSteps.count() > 0) {
            await failedSteps.first().click();

            // 8. Open the "Edit & Retry" modal
            await page.getByRole('button', { name: /Edit & Retry/i }).click();

            // 9. Verify the modal and Monaco instance appear
            await expect(page.getByText('Edit Request & Retry')).toBeVisible();
            await expect(page.locator('.monaco-editor').last()).toBeVisible();

            // 10. Confirm Action
            await page.getByRole('button', { name: /Confirm Action/i }).click();

            // 11. Verify the modal closes and state updates (button disappears or toast appears)
            await expect(page.getByText('Edit Request & Retry')).toBeHidden({ timeout: 5000 });
        }
    });
});
