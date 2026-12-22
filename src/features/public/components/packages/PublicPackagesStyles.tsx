import React from 'react';

export const PublicPackagesStyles: React.FC = () => (
    <style>{`
        .template-wrapper { background-color: var(--public-bg); color: var(--public-text-primary); }

        /* Cover image: rounded top corners matching card */
        .template-wrapper .package-card-cover {
            border-radius: 1rem 1rem 0 0;
            overflow: hidden;
        }

        /* Crossfade halus antar foto galeri paket (hero & cover kartu) */
        @keyframes packageSlideEnter {
            from { opacity: 0; }
            to { opacity: 1; }
        }
        .template-wrapper .package-slide-enter {
            animation: packageSlideEnter 900ms ease-out both;
        }
        @media (prefers-reduced-motion: reduce) {
            .template-wrapper .package-slide-enter { animation: none; }
        }

        /* Booking button override — must beat src/styles/app-core.css !important rules */
        .template-wrapper button.package-booking-button.button-primary,
        .template-wrapper .package-booking-button,
        button.package-booking-button {
            font-size: 1.25rem !important;
            font-weight: 600 !important;
            min-height: 54px !important;
            max-height: none !important;
            height: auto !important;
            line-height: 1.35 !important;
            padding: 0.875rem 1.5rem !important;
            width: 100% !important;
            border-radius: 0.875rem !important;
            display: inline-flex !important;
            align-items: center !important;
            justify-content: center !important;
            text-align: center !important;
            box-shadow: 0 4px 14px rgba(0, 0, 0, 0.12) !important;
        }

        #package-booking-form .input-group {
            display: flex !important;
            flex-direction: column !important;
            gap: 5px !important;
        }
        #package-booking-form .input-label {
            position: static !important;
            order: -1;
            display: block !important;
            inset: auto !important;
            margin: 0 !important;
            font-size: 13px !important;
            line-height: 1.35 !important;
            transform: none !important;
            transition: none !important;
            background-color: transparent !important;
            color: var(--color-text-primary) !important;
        }
        #package-booking-form .input-field,
        #package-booking-form .input-field:focus,
        #package-booking-form select.input-field:focus {
            border: 1px solid #111 !important;
        }
        #package-booking-form .input-field::placeholder {
            color: rgba(42, 53, 71, 0.48) !important;
            opacity: 1 !important;
        }
        #package-booking-form .payment-summary {
            background-color: var(--color-accent) !important;
            border-color: var(--color-accent) !important;
        }
        #package-booking-form .payment-summary,
        #package-booking-form .payment-summary :not(input) {
            color: #fff !important;
        }
        #package-booking-form .payment-summary .border-brand-border {
            border-color: rgba(255, 255, 255, 0.35) !important;
        }
        #package-booking-form .payment-summary .payment-bank-account {
            background-color: rgba(255, 255, 255, 0.12) !important;
            border-color: rgba(255, 255, 255, 0.35) !important;
        }
        #package-booking-form .payment-summary input.input-field {
            color: var(--color-text-primary) !important;
            caret-color: var(--color-text-primary) !important;
        }
        #package-booking-form .payment-summary .input-group {
            gap: 7px !important;
        }
        #package-booking-form .payment-summary .input-group > p {
            margin-top: 0 !important;
            line-height: 1.35 !important;
        }
        @media (max-width: 768px) {
            #package-booking-form {
                width: 100% !important;
                max-width: 100% !important;
                padding: 0 !important;
            }
            #package-booking-form .package-addon-option {
                flex-wrap: nowrap !important;
                font-size: 0.8rem !important;
                line-height: 1.35 !important;
            }
            #package-booking-form .package-addon-option > span {
                min-width: 0 !important;
                flex: 1 1 0% !important;
            }
            #package-booking-form .package-addon-option > div {
                flex-shrink: 0 !important;
                gap: 0.5rem !important;
            }
            #package-booking-form .package-addon-option > div > span {
                white-space: nowrap !important;
            }
            #package-booking-form > .grid {
                width: 100% !important;
                gap: 1.5rem !important;
            }
            #package-booking-form .booking-form-section {
                width: 100% !important;
                min-width: 0 !important;
                padding: 0 !important;
                background: transparent !important;
                border: 0 !important;
                border-radius: 0 !important;
                box-shadow: none !important;
            }
            #package-booking-form .booking-options-addon-section {
                margin-top: 1rem !important;
                padding-top: 0.75rem !important;
                border-top: 1px solid color-mix(in srgb, var(--color-accent) 25%, transparent) !important;
            }
            :is(#root, .app-modal-dialog) #package-booking-form .input-group label.input-label {
                font-size: 14px !important;
                line-height: 1.35 !important;
            }
            :is(#root, .app-modal-dialog) #package-booking-form input.input-field:not([type="checkbox"]):not([type="radio"]):not([type="file"]):not([type="hidden"]):not([type="button"]):not([type="submit"]):not([type="reset"]),
            :is(#root, .app-modal-dialog) #package-booking-form select.input-field {
                box-sizing: border-box;
                min-height: 44px !important;
                height: 44px !important;
                padding: 0.65rem 0.75rem !important;
                font-size: 16px !important;
                line-height: 1.25 !important;
            }
            #package-booking-form .input-field:focus-visible {
                outline: 2px solid var(--color-accent) !important;
                outline-offset: 1px !important;
            }
            .template-wrapper .workflow-title {
                font-size: 1rem !important;
                line-height: 1.35 !important;
            }
            .template-wrapper .workflow-subtitle,
            .template-wrapper .workflow-meta {
                font-size: 0.75rem !important;
                line-height: 1.35 !important;
            }
            .template-wrapper .workflow-label {
                font-size: 0.875rem !important;
                line-height: 1.35 !important;
            }
            .template-wrapper button.workflow-trigger {
                min-height: 40px !important;
                height: auto !important;
                max-height: none !important;
            }
            .template-wrapper .workflow-copy {
                font-size: 0.875rem !important;
                line-height: 1.5 !important;
            }
            .template-wrapper .package-card-cover { aspect-ratio: 16 / 9 !important; height: auto !important; }
            .template-wrapper .package-category-title {
                font-size: 1.5rem !important;
                line-height: 1.25 !important;
                overflow-wrap: anywhere;
            }
            .template-wrapper .package-category-description {
                font-size: 0.875rem !important;
                line-height: 1.5 !important;
            }
            .template-wrapper .package-card-title {
                font-size: 1.35rem !important;
                font-weight: 600 !important;
                line-height: 1.25 !important;
                letter-spacing: -0.01em !important;
            }
            .template-wrapper .package-main-price {
                font-size: 1.75rem !important;
                font-weight: 600 !important;
                color: var(--color-text-light) !important;
                line-height: 1.2 !important;
                letter-spacing: -0.02em !important;
            }
            .template-wrapper .package-desc-text { font-size: 0.82rem !important; line-height: 1.5 !important; }
            .template-wrapper .package-duration-row {
                display: grid !important;
                grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
                gap: 0.5rem !important;
                overflow: visible !important;
            }
            .template-wrapper .package-duration-heading { font-size: 0.75rem !important; }
            .template-wrapper .package-duration-item {
                display: flex !important;
                flex-direction: column !important;
                gap: 0.35rem !important;
                grid-column: 1 / -1 !important;
                width: 100% !important;
                min-width: 0 !important;
            }
            .template-wrapper .package-duration-option {
                min-height: 40px !important;
                padding: 0.5rem 0.65rem !important;
                min-width: 0 !important;
                max-width: 100% !important;
                width: 100% !important;
                display: flex !important;
                flex-direction: row !important;
                align-items: center !important;
                justify-content: flex-start !important;
                text-align: left !important;
            }
            .template-wrapper .package-duration-label {
                font-size: 0.8rem !important;
                font-weight: 600 !important;
                line-height: 1.25 !important;
                min-width: 0 !important;
                max-width: 100% !important;
                white-space: normal !important;
                overflow: visible !important;
                text-overflow: clip !important;
                overflow-wrap: anywhere !important;
                display: block !important;
                text-align: left !important;
            }
            .template-wrapper .package-duration-price {
                font-size: 1.5rem !important;
                font-weight: 600 !important;
                line-height: 1.15 !important;
                color: var(--color-text-light) !important;
                letter-spacing: -0.02em !important;
                white-space: nowrap !important;
                max-width: 100% !important;
                display: block !important;
                text-align: left !important;
            }

            /* Mobile booking button — kecil namun tetap nyaman dibaca */
            .template-wrapper button.package-booking-button.button-primary,
            .template-wrapper .package-booking-button,
            button.package-booking-button,
            .package-booking-button {
                font-size: 0.9rem !important;
                font-weight: 600 !important;
                min-height: 42px !important;
                max-height: none !important;
                height: auto !important;
                line-height: 1.3 !important;
                padding: 0.7rem 0.9rem !important;
                width: 100% !important;
                border-radius: 0.75rem !important;
                letter-spacing: 0.01em !important;
                display: flex !important;
                align-items: center !important;
                justify-content: center !important;
                text-align: center !important;
                box-shadow: 0 4px 14px rgba(0, 0, 0, 0.12) !important;
            }
        }
    `}</style>
);
