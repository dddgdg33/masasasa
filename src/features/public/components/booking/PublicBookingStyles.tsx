import React from 'react';

export const PublicBookingStyles: React.FC = () => (
    <style>{`
        .template-wrapper { background-color: var(--public-bg); color: var(--public-text-primary); --public-accent: #000; --public-accent-hover: #262626; --public-accent-hsl: 0 0% 0%; }
        .template-wrapper .text-gradient { background: none; color: #000 !important; -webkit-text-fill-color: #000; }
        .template-classic .form-container { max-width: 64rem; width: 100%; margin: auto; }
        .template-modern .form-container { max-width: 72rem; width: 100%; margin: auto; display: grid; grid-template-columns: 1fr 2fr; gap: 2rem; align-items: start; }
        .template-gallery .form-container { max-width: 56rem; width: 100%; margin: auto; }
        .public-booking-form label { font-size: 12px !important; line-height: 1.4 !important; }
        .public-booking-form p { font-size: 12px !important; line-height: 1.45 !important; }
        main:nth-of-type(1) > div#root:nth-of-type(1) > div:nth-of-type(1) > div:nth-of-type(1) > div:nth-of-type(1) > form:nth-of-type(1) > div:nth-of-type(1) > div:nth-of-type(1) {
            display: flex;
            flex-direction: column;
            gap: 16px !important;
            padding: 16px;
            border: 1px solid #e5e7eb;
            border-radius: 12px;
            background-color: #f9fafb;
        }
        main:nth-of-type(1) > div#root:nth-of-type(1) > div:nth-of-type(1) > div:nth-of-type(1) > div:nth-of-type(1) > form:nth-of-type(1) > div:nth-of-type(1) > div:nth-of-type(1) > div:nth-of-type(3) { display: none !important; }
        .public-booking-form input:not([type="file"]), .public-booking-form select:not(.package-select) { font-size: 14px !important; height: 34px !important; min-height: 34px !important; padding: 0 12px !important; border-radius: 8px !important; }
        .public-booking-form #promoCode,
        .public-booking-form #dp {
            border: 1px solid #111 !important;
            font-weight: 600 !important;
        }
        .public-booking-form #promoCode:focus,
        .public-booking-form #dp:focus {
            border-color: #000 !important;
        }
        .public-booking-form textarea { font-size: 14px !important; }
        .public-booking-form input::placeholder, .public-booking-form textarea::placeholder { font-size: 13px !important; }
        .public-booking-form h4 { font-size: 16px !important; line-height: 1.35 !important; }
        main:nth-of-type(1) > div#root:nth-of-type(1) > div:nth-of-type(1) > div:nth-of-type(1) > div:nth-of-type(1) > form:nth-of-type(1) > div:nth-of-type(1) > div:nth-of-type(2) > div:nth-of-type(2) { padding: 12px; border: 1px solid #e5e7eb; border-radius: 8px; margin-bottom: 12px; }
        main:nth-of-type(1) > div#root:nth-of-type(1) > div:nth-of-type(1) > div:nth-of-type(1) > div:nth-of-type(1) > form:nth-of-type(1) > div:nth-of-type(1) > div:nth-of-type(2) > div:nth-of-type(3) > p:nth-of-type(2) { margin-bottom: 8px; font-weight: 500; }
        main:nth-of-type(1) > div#root:nth-of-type(1) > div:nth-of-type(1) > div:nth-of-type(1) > div:nth-of-type(1) > form:nth-of-type(1) > div:nth-of-type(1) > div:nth-of-type(2) > div:nth-of-type(3) > div:nth-of-type(2) > div:nth-of-type(1) { margin-bottom: 8px; }
        main:nth-of-type(1) > div#root:nth-of-type(1) > div:nth-of-type(1) > div:nth-of-type(1) > div:nth-of-type(1) > form:nth-of-type(1) > div:nth-of-type(1) > div:nth-of-type(2) > div:nth-of-type(3) > div:nth-of-type(3) { display: flex; flex-direction: column; gap: 8px; }
        @media (max-width: 640px) {
            #root .public-page-body .public-booking-form button#packageId,
            #root .public-page-body .public-booking-form button.package-option-button {
                box-sizing: border-box;
                width: 100%;
                min-width: 0 !important;
                min-height: 56px !important;
                max-height: none !important;
                height: auto !important;
                padding: 8px !important;
                font-size: 14px !important;
                line-height: 1.3 !important;
                gap: 8px !important;
                border-radius: 12px !important;
            }
            #root .public-page-body .public-booking-form button.package-option-button {
                column-gap: 8px !important;
                row-gap: 2px !important;
            }
            #root .public-page-body .public-booking-form .package-option-button svg {
                width: 20px !important;
                height: 20px !important;
                max-width: 20px !important;
                max-height: 20px !important;
            }
            #root .public-page-body .public-booking-form .package-picker-heading {
                font-size: 14px !important;
                line-height: 1.3 !important;
            }
            #root .public-page-body .public-booking-form .package-picker-title {
                font-size: 13px !important;
                line-height: 1.3 !important;
                display: -webkit-box;
                -webkit-box-orient: vertical;
                -webkit-line-clamp: 2;
                overflow: hidden;
                overflow-wrap: anywhere;
            }
            #root .public-page-body .public-booking-form .package-picker-subtitle {
                font-size: 12px !important;
                line-height: 1.35 !important;
            }
            #root .public-page-body .public-booking-form .package-picker-price {
                font-size: 12px !important;
                line-height: 1.25 !important;
            }
            #root .public-page-body .public-booking-form .duration-option-label,
            #root .public-page-body .public-booking-form .duration-option-price {
                font-size: 13px !important;
                line-height: 1.3 !important;
            }
            #root .public-page-body .public-booking-form .package-required-badge,
            #root .public-page-body .public-booking-form .package-price-caption {
                font-size: 11px !important;
                line-height: 1.3 !important;
            }
            #root .public-page-body .public-booking-form .total-cost-label,
            #root .public-page-body .public-booking-form .total-cost-value {
                font-size: 12px !important;
                line-height: 1.3 !important;
            }
        }
        .public-booking-form .booking-upload-box { box-sizing: border-box; width: 100%; min-width: 0; padding: 12px; }
        .public-booking-form .booking-upload-icon { width: 40px !important; height: 40px !important; }
        .public-booking-form .booking-upload-instruction { font-size: 14px !important; }
        .public-booking-form .booking-upload-hint { font-size: 12px !important; }
        .public-booking-form .booking-upload-selected { font-size: 13px !important; line-height: 1.4 !important; }
        .public-booking-form .booking-upload-box button,
        .public-booking-form .booking-upload-box label {
            max-width: 100%;
            white-space: normal;
        }
        @media (max-width: 640px) {
            .public-page-body .public-booking-form input:not([type="file"]):not([type="checkbox"]):not([type="radio"]):not([type="hidden"]):not([type="range"]),
            .public-page-body .public-booking-form select:not(.package-select) {
                box-sizing: border-box;
                width: 100%;
                max-width: 100%;
                min-width: 0;
                height: 40px !important;
                min-height: 40px !important;
                padding: 0 10px !important;
                font-size: 13px !important;
                line-height: 1.25 !important;
                border-radius: 8px !important;
            }
            .public-page-body .public-booking-form textarea {
                box-sizing: border-box;
                width: 100%;
                max-width: 100%;
                min-width: 0;
                min-height: 66px !important;
                height: auto;
                padding: 7px 10px !important;
                font-size: 13px !important;
                line-height: 1.3 !important;
                border-radius: 8px !important;
            }
            .public-page-body .public-booking-form label {
                font-size: 12px !important;
                line-height: 1.3 !important;
            }
            .public-page-body .public-booking-form.space-y-5 > * + *,
            .public-page-body .public-booking-form .space-y-5 > * + * {
                margin-top: 7px !important;
            }
            .public-page-body .public-booking-form input[type="checkbox"],
            .public-page-body .public-booking-form input[type="radio"] {
                width: 18px;
                height: 18px;
                flex-shrink: 0;
            }
            .public-page-body .public-booking-form > div:last-child {
                padding-top: 8px !important;
            }
            #root .public-page-body .public-booking-form button[type="submit"] {
                box-sizing: border-box;
                width: 100%;
                min-height: 56px !important;
                max-height: none !important;
                height: auto !important;
                padding: 16px 24px !important;
                font-size: 16px !important;
                line-height: 1.4 !important;
                border-radius: 12px !important;
            }
            .public-booking-form .booking-upload-box {
                width: 100%;
                margin: 8px 0 0;
                padding: 10px;
            }
            .public-booking-form input[type="file"].sr-only {
                position: fixed !important;
                top: -9999px !important;
                left: -9999px !important;
                width: 1px !important;
                height: 1px !important;
                overflow: hidden !important;
                opacity: 0 !important;
            }
        }
        @media (max-width: 768px) { .template-modern .form-container { grid-template-columns: 1fr; } }
    `}</style>
);
