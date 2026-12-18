import fs from 'node:fs';
import React from 'react';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import MobileDisplayPanel from './MobileDisplayPanel';
import { MOBILE_UI_SCALE_STORAGE_KEY } from '../../../utils/mobileUiScale';

const MOBILE_UI_SCALE_SYNC_EVENT = 'venapindah-mobile-ui-scale-sync';

const mobileScaleMocks = vi.hoisted(() => ({
    saveRemoteMobileUiScale: vi.fn(),
}));

vi.mock('../../../lib/supabaseClient', () => ({ isSupabaseConfigured: true }));

vi.mock('../../../services/mobileUiScale', () => ({
    MOBILE_UI_SCALE_SYNC_EVENT: 'venapindah-mobile-ui-scale-sync',
    saveRemoteMobileUiScale: mobileScaleMocks.saveRemoteMobileUiScale,
}));

describe('MobileDisplayPanel', () => {
    beforeEach(() => {
        window.localStorage.clear();
        document.documentElement.style.removeProperty('--mobile-ui-scale');
        mobileScaleMocks.saveRemoteMobileUiScale.mockReset().mockImplementation(async (scale: number) => scale);
    });

    it('saves the mobile text scale to Supabase only after the user clicks save', async () => {
        render(<MobileDisplayPanel />);
        let finishRemoteSave: ((scale: number) => void) | undefined;
        mobileScaleMocks.saveRemoteMobileUiScale.mockImplementationOnce(scale => new Promise(resolve => {
            finishRemoteSave = resolve;
        }));

        fireEvent.change(screen.getByRole('slider', { name: 'Ukuran teks dan tampilan mobile' }), {
            target: { value: '1.25' },
        });

        expect(window.localStorage.getItem(MOBILE_UI_SCALE_STORAGE_KEY)).toBeNull();
        expect(document.documentElement.style.getPropertyValue('--mobile-ui-scale')).toBe('1.25');
        expect(screen.getByText('125%')).not.toBeNull();

        fireEvent.click(screen.getByRole('button', { name: 'Simpan skala mobile' }));

        expect(window.localStorage.getItem(MOBILE_UI_SCALE_STORAGE_KEY)).toBeNull();
        expect(screen.getByText('Menyimpan...')).not.toBeNull();
        finishRemoteSave?.(1.25);
        await waitFor(() => expect(mobileScaleMocks.saveRemoteMobileUiScale).toHaveBeenCalledWith(1.25));
        expect(window.localStorage.getItem(MOBILE_UI_SCALE_STORAGE_KEY)).toBe('1.25');
        expect(screen.getByText('Preferensi disimpan ke akun Supabase ini.')).not.toBeNull();
    });

    it('resets the applied scale immediately and persists the default only after save', async () => {
        window.localStorage.setItem(MOBILE_UI_SCALE_STORAGE_KEY, '1.25');
        const { unmount } = render(<MobileDisplayPanel />);

        fireEvent.click(screen.getByRole('button', { name: 'Reset 100%' }));

        expect(document.documentElement.style.getPropertyValue('--mobile-ui-scale')).toBe('1');
        expect(screen.getByText('100%')).not.toBeNull();
        expect(window.localStorage.getItem(MOBILE_UI_SCALE_STORAGE_KEY)).toBe('1.25');

        fireEvent.click(screen.getByRole('button', { name: 'Simpan skala mobile' }));

        await waitFor(() => expect(mobileScaleMocks.saveRemoteMobileUiScale).toHaveBeenCalledWith(1));
        expect(window.localStorage.getItem(MOBILE_UI_SCALE_STORAGE_KEY)).toBe('1');
        unmount();

        render(<MobileDisplayPanel />);
        await waitFor(() => {
            expect(screen.getByText('100%')).not.toBeNull();
            expect(document.documentElement.style.getPropertyValue('--mobile-ui-scale')).toBe('1');
        });
    });

    it('reports remote persistence errors without marking the preference as saved', async () => {
        mobileScaleMocks.saveRemoteMobileUiScale.mockRejectedValueOnce(new Error('Kolom belum tersedia.'));
        render(<MobileDisplayPanel />);

        fireEvent.change(screen.getByRole('slider', { name: 'Ukuran teks dan tampilan mobile' }), {
            target: { value: '1.25' },
        });
        fireEvent.click(screen.getByRole('button', { name: 'Simpan skala mobile' }));

        expect((await screen.findByRole('alert')).textContent).toContain('Kolom belum tersedia.');
        expect((screen.getByRole('button', { name: 'Simpan skala mobile' }) as HTMLButtonElement).disabled).toBe(false);
        expect(window.localStorage.getItem(MOBILE_UI_SCALE_STORAGE_KEY)).toBeNull();
    });

    it('applies the user-controlled mobile scale in the app stylesheet', () => {
        const css = fs.readFileSync(`${process.cwd()}/app/index.css`, 'utf8');
        const scaleAnchor = css.indexOf('html { font-size: 16px !important;');
        const scaleStart = css.lastIndexOf('@media (max-width: 768px)', scaleAnchor);
        const mobileOverrides = css.slice(scaleStart);

        expect(css).toContain('min-width: min(640px, 100%);');
        expect(mobileOverrides).toContain('main[data-mobile-ui-scale-excluded="true"]');
        expect(mobileOverrides).toContain('#invoice');
        expect(mobileOverrides).toContain('.invoice-document-mobile');
        expect(mobileOverrides).toContain('.text-xs { font-size: calc(12px * var(--mobile-ui-scale, 1)) !important;');
        expect(mobileOverrides).toContain('button[class*="text-"]');
        expect(mobileOverrides).toContain('main button[class*="text-"]');
        expect(mobileOverrides).toContain('main .client-report-tab-switcher.flex > button[class*="text-"]');
        expect(mobileOverrides).toContain('.transactions-mobile-actions button[aria-label]:not([class*="w-11"][class*="h-6"])');
        expect(mobileOverrides).toContain('width: 36px !important;');
        expect(mobileOverrides).toContain('min-height: max(44px, calc(40px * var(--mobile-ui-scale, 1))) !important;');
        expect(mobileOverrides).toContain('font-size: calc(14px * var(--mobile-ui-scale, 1)) !important;');
        expect(mobileOverrides).toContain('table td p,');
        expect(mobileOverrides).toContain('.input-group input.input-field:not([type="checkbox"])');
        expect(mobileOverrides).toContain('label.input-label,');
        expect(mobileOverrides).toContain('.stat-card-value,');
        expect(mobileOverrides).toContain('button[class*="text-"]');
        expect(mobileOverrides).toContain('button svg,');
        expect(mobileOverrides).toContain('width: calc(16px * var(--mobile-ui-scale, 1)) !important;');
        expect(mobileOverrides).not.toContain('width: max(16px, calc(16px * var(--mobile-ui-scale, 1))) !important;');
        expect(mobileOverrides).toContain('button[class*="text-"]:has(svg)');
        expect(mobileOverrides).toContain(':not([class*="flex-col"]):not(.dashboard-action-card):not(.finance-add-pocket-card)');
        const iconButtonRuleStart = mobileOverrides.indexOf('button[class*="text-"]:has(svg)');
        const iconButtonRuleEnd = mobileOverrides.indexOf('}', iconButtonRuleStart);
        expect(mobileOverrides.slice(iconButtonRuleStart, iconButtonRuleEnd)).not.toContain('white-space: nowrap !important;');
        expect(mobileOverrides).toContain('[class~="sm:text-2xl"].font-extrabold.tabular-nums');
        expect(mobileOverrides).toContain('[class~="min-h-[90px]"][class~="sm:min-h-0"]');
        const statCardHeaderStart = mobileOverrides.indexOf('[class~="min-h-[90px]"][class~="sm:min-h-0"][class~="rounded-xl"][class~="sm:rounded-2xl"][class~="p-2.5"] > div:first-child {');
        const statCardHeaderEnd = mobileOverrides.indexOf('}', statCardHeaderStart);
        expect(mobileOverrides.slice(statCardHeaderStart, statCardHeaderEnd)).toContain('position: relative !important;');
        expect(mobileOverrides).toContain('font-size: min(calc(16px * var(--mobile-ui-scale, 1)), 17px) !important;');
        expect(mobileOverrides).toContain('[class~="grid-cols-2"][class~="lg:grid-cols-4"] > div[class~="flex"]');
        expect(mobileOverrides).toContain('width: max-content !important;');
        expect(mobileOverrides).toContain('font-size: min(calc(14px * var(--mobile-ui-scale, 1)), 16px) !important;');
        expect(mobileOverrides).toContain('font-size: min(calc(11px * var(--mobile-ui-scale, 1)), 12px) !important;');
        expect(mobileOverrides).toContain('button[class*="w-11"][class*="h-6"]');
        expect(mobileOverrides).toContain('width: calc(44px * var(--mobile-ui-scale, 1)) !important;');
        expect(mobileOverrides).toContain('min-height: max(44px, calc(40px * var(--mobile-ui-scale, 1))) !important;');
        expect(mobileOverrides).toContain('width: calc(16px * var(--mobile-ui-scale, 1)) !important;');
        expect(mobileOverrides).not.toContain('width: max(16px, calc(16px * var(--mobile-ui-scale, 1))) !important;');
        expect(mobileOverrides).toContain('a[class*="flex"]');
        expect(mobileOverrides).toContain('nav[aria-label="breadcrumb"] a');
        expect(mobileOverrides).toContain('button[class*="w-11"][class*="h-6"]::after');
        expect(mobileOverrides).toContain('button > span:not([class*="text-"])');
        expect(mobileOverrides).toContain('[role="dialog"] .grid.grid-cols-2 > div p.text-2xl.font-bold');
        expect(mobileOverrides).toContain('font-size: calc(9px * var(--mobile-ui-scale, 1)) !important;');
        expect(mobileOverrides).not.toContain('font-size: max(9px, calc(9px * var(--mobile-ui-scale, 1))) !important;');
        expect(mobileOverrides).toContain('.dashboard-action-card > div:last-child p:first-child');
        expect(mobileOverrides).toContain('p.text-xs.font-semibold.truncate');
            expect(mobileOverrides).toContain('textarea.input-field,');
            expect(mobileOverrides).toContain('#modal-title:empty');
        expect(mobileOverrides).toContain('html { font-size: 16px !important; }');
        expect(mobileOverrides).not.toContain('calc(0.75rem * var(--mobile-ui-scale, 1))');
        expect(css).toContain('font-size: calc(0.62rem * var(--mobile-ui-scale, 1)) !important;');
        expect(css).toContain('font-size: calc(0.58rem * var(--mobile-ui-scale, 1)) !important;');
    });

    it('keeps the invoice list in the mobile scale scope', () => {
        const app = fs.readFileSync(`${process.cwd()}/src/App.tsx`, 'utf8');

        expect(app).not.toContain('data-mobile-ui-scale-excluded={routing.activeView === ViewType.INVOICES');
    });

    it('keeps labels above inputs instead of floating inside the field box', () => {
        const css = fs.readFileSync(`${process.cwd()}/app/index.css`, 'utf8');

        expect(css).toContain('.input-group {');
        expect(css).toContain('.input-group > .input-label');
        expect(css).toContain('position: static !important');
    });

    it('follows a late global mobile scale sync without loading it itself', async () => {
        render(<MobileDisplayPanel />);

        act(() => {
            window.dispatchEvent(new CustomEvent(MOBILE_UI_SCALE_SYNC_EVENT, { detail: 0.8 }));
        });

        await waitFor(() => expect(screen.getByText('80%')).not.toBeNull());
        // The panel is not the loader: it must never trigger a remote fetch.
        expect(mobileScaleMocks.saveRemoteMobileUiScale).not.toHaveBeenCalled();
    });

    it('keeps the saved scale after the settings panel is reopened', async () => {
        const { unmount } = render(<MobileDisplayPanel />);
        fireEvent.change(screen.getByRole('slider', { name: 'Ukuran teks dan tampilan mobile' }), {
            target: { value: '1.25' },
        });
        fireEvent.click(screen.getByRole('button', { name: 'Simpan skala mobile' }));

        await waitFor(() => expect(screen.getByText('Preferensi disimpan ke akun Supabase ini.')).not.toBeNull());
        expect(window.localStorage.getItem(MOBILE_UI_SCALE_STORAGE_KEY)).toBe('1.25');
        unmount();

        render(<MobileDisplayPanel />);
        await waitFor(() => {
            expect(screen.getByText('125%')).not.toBeNull();
            expect(document.documentElement.style.getPropertyValue('--mobile-ui-scale')).toBe('1.25');
        });
    });

    it('does not report success or persist locally when the remote session is absent', async () => {
        mobileScaleMocks.saveRemoteMobileUiScale.mockResolvedValueOnce(undefined);
        render(<MobileDisplayPanel />);

        fireEvent.change(screen.getByRole('slider', { name: 'Ukuran teks dan tampilan mobile' }), {
            target: { value: '1.4' },
        });
        fireEvent.click(screen.getByRole('button', { name: 'Simpan skala mobile' }));

        expect((await screen.findByRole('alert')).textContent).toContain('tidak mengembalikan hasil penyimpanan');
        expect(window.localStorage.getItem(MOBILE_UI_SCALE_STORAGE_KEY)).toBeNull();
        expect(screen.queryByText('Preferensi disimpan di browser ini.')).toBeNull();
        expect((screen.getByRole('button', { name: 'Simpan skala mobile' }) as HTMLButtonElement).disabled).toBe(false);
    });
});
