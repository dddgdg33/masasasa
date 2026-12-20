export function getInvoiceDocumentStyles(id: string): string {
  return `
        /* Explicitly style and protect the invoice document from outside index.css pollution */
        #${id}, .invoice-container {
          width: 100% !important;
          max-width: 800px;
          box-sizing: border-box !important;
          background-color: #ffffff !important;
          color: #0f172a !important;
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif !important;
          -webkit-font-smoothing: antialiased !important;
          overflow: visible !important;
        }
        .force-desktop,
        .html2pdf__container #${id},
        .html2pdf__container .invoice-container {
          width: 100% !important;
          max-width: 100% !important;
          min-width: 0 !important;
          margin: 0 !important;
          box-shadow: none !important;
          border-left: none !important;
          border-right: none !important;
          overflow: visible !important;
        }
        #${id} *, .invoice-container * {
          box-sizing: border-box !important;
        }
        #${id} .invoice-table-wrapper, .invoice-container .invoice-table-wrapper {
          page-break-inside: auto !important;
          break-inside: auto !important;
          overflow: visible !important;
          border: none !important;
        }
        #${id} table, .invoice-container table {
          border-collapse: collapse !important;
          border: 1.5px solid #000000 !important;
          width: 100% !important;
          table-layout: fixed !important;
          background-color: #ffffff !important;
          page-break-inside: auto !important;
          break-inside: auto !important;
        }
        #${id} thead, .invoice-container thead {
          display: table-header-group !important;
          page-break-inside: avoid !important;
          break-inside: avoid !important;
        }
        #${id} thead tr, .invoice-container thead tr {
          background-color: #f8fafc !important;
          border-bottom: 1.5px solid #000000 !important;
          page-break-inside: avoid !important;
          break-inside: avoid !important;
        }
        #${id} thead th, .invoice-container thead th {
          background-color: #f8fafc !important;
          border: 1px solid #000000 !important;
          border-top: none !important;
          padding: 7px 10px !important;
          font-size: 10px !important;
          font-weight: 800 !important;
          text-transform: uppercase !important;
          letter-spacing: 0.05em !important;
          color: #000000 !important;
          vertical-align: top !important;
        }
        #${id} tbody, .invoice-container tbody {
          page-break-inside: auto !important;
          break-inside: auto !important;
        }
        #${id} tbody tr, .invoice-container tbody tr {
          background-color: #ffffff !important;
          border-bottom: 1px solid #000000 !important;
          page-break-inside: avoid !important;
          break-inside: avoid !important;
          vertical-align: top !important;
        }
        #${id} tbody tr:nth-child(even), .invoice-container tbody tr:nth-child(even) {
          background-color: #ffffff !important;
        }
        #${id} {
          width: 100% !important;
          max-width: 800px;
          box-sizing: border-box !important;
          background-color: #ffffff !important;
        }
        .force-desktop,
        .html2pdf__container #${id} {
          width: 100% !important;
          max-width: 100% !important;
          min-width: 0 !important;
          margin: 0 !important;
          box-shadow: none !important;
        }
        #${id} tbody td, .invoice-container tbody td {
          border: 1px solid #000000 !important;
          padding: 6px 10px !important;
          padding-top: 6px !important;
          padding-bottom: 6px !important;
          background-color: #ffffff !important;
          vertical-align: top !important;
          color: #000000 !important;
          line-height: 1.15 !important;
        }
        #${id} p, .invoice-container p {
          margin: 0 !important;
          line-height: 1.35 !important;
        }
        #${id} tbody td .invoice-desc-box,
        .invoice-container tbody td .invoice-desc-box {
          margin: 0 !important;
          padding: 0 !important;
          display: block !important;
        }
        #${id} tbody td .invoice-item-title,
        .invoice-container tbody td .invoice-item-title {
          margin: 0 !important;
          padding: 0 !important;
          line-height: 1.15 !important;
          display: block !important;
        }
        #${id} tbody td .invoice-item-title-main,
        .invoice-container tbody td .invoice-item-title-main {
          line-height: 1.08 !important;
        }
        #${id} tbody td .invoice-item-sub,
        .invoice-container tbody td .invoice-item-sub {
          margin: 0 !important;
          padding: 0 !important;
          line-height: 1.25 !important;
        }
        #${id} tbody td .invoice-item-tag,
        .invoice-container tbody td .invoice-item-tag {
          margin-top: 2px !important;
          margin-bottom: 0 !important;
          padding: 0 !important;
          line-height: 1.15 !important;
          display: block !important;
        }
        @media (max-width: 768px) {
          #${id}:not(.force-desktop) {
            overflow: hidden !important;
          }
          #${id}:not(.force-desktop) .invoice-header {
            padding: 10px 12px !important;
          }
          #${id}:not(.force-desktop) .invoice-header-content {
            display: flex !important;
            flex-direction: row !important;
            justify-content: space-between !important;
            align-items: flex-start !important;
            gap: 8px !important;
            width: 100% !important;
          }
          #${id}:not(.force-desktop) .invoice-brand-panel {
            flex: 1 1 0% !important;
            min-width: 0 !important;
            width: auto !important;
            max-width: 56% !important;
            display: flex !important;
            flex-direction: column !important;
            align-items: flex-start !important;
          }
          #${id}:not(.force-desktop) .invoice-meta-panel {
            flex: 0 0 auto !important;
            width: auto !important;
            max-width: 44% !important;
            display: flex !important;
            flex-direction: column !important;
            align-items: flex-end !important;
            text-align: right !important;
          }
          #${id}:not(.force-desktop) .invoice-body {
            padding: 10px 12px !important;
          }
          #${id}:not(.force-desktop) .invoice-logo {
            display: block !important;
            height: 32px !important;
            max-height: 32px !important;
            width: auto !important;
            max-width: 120px !important;
            object-fit: contain !important;
            object-position: left center !important;
            margin-bottom: 2px !important;
          }
          #${id}:not(.force-desktop) .invoice-title {
            font-size: 14px !important;
            line-height: 1.1 !important;
            color: var(--color-accent, #3b82f6) !important;
            text-align: right !important;
            margin-bottom: 3px !important;
          }
          #${id}:not(.force-desktop) .invoice-meta-badge {
            font-size: 7px !important;
            padding: 2px 6px !important;
            white-space: nowrap !important;
            margin-bottom: 3px !important;
          }
          #${id}:not(.force-desktop) .invoice-company-meta {
            width: 100% !important;
            max-width: 100% !important;
            overflow-wrap: break-word !important;
            word-break: break-word !important;
          }
          #${id}:not(.force-desktop) .invoice-company-meta p {
            font-size: 7px !important;
            line-height: 1.35 !important;
            white-space: normal !important;
            overflow-wrap: break-word !important;
            word-break: break-word !important;
          }
          #${id}:not(.force-desktop) .invoice-meta-text {
            text-align: right !important;
            width: 100% !important;
          }
          #${id}:not(.force-desktop) .invoice-meta-text p,
          #${id}:not(.force-desktop) .invoice-meta-text span {
            font-size: 7px !important;
            line-height: 1.35 !important;
            white-space: nowrap !important;
            text-align: right !important;
          }
          #${id}:not(.force-desktop) .invoice-section {
            display: grid !important;
            grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
            gap: 10px !important;
            padding-bottom: 8px !important;
          }
          #${id}:not(.force-desktop) .invoice-section > div {
            min-width: 0 !important;
            overflow-wrap: break-word !important;
            word-break: break-word !important;
          }
          #${id}:not(.force-desktop) .invoice-party-meta p,
          #${id}:not(.force-desktop) .invoice-party-meta span {
            font-size: 7px !important;
            line-height: 1.3 !important;
          }
          #${id}:not(.force-desktop) .invoice-section-label {
            font-size: 6.5px !important;
            line-height: 1.2 !important;
          }
          #${id}:not(.force-desktop) .invoice-party-name {
            font-size: 9.5px !important;
            line-height: 1.25 !important;
          }
          #${id}:not(.force-desktop) .invoice-table-wrapper {
            overflow-x: hidden !important;
            display: block !important;
            width: 100% !important;
            margin-bottom: 10px !important;
          }
          #${id}:not(.force-desktop) table {
            table-layout: fixed !important;
            min-width: 0 !important;
            width: 100% !important;
            font-size: 7.5px !important;
            border: 1px solid #000000 !important;
          }
          #${id}:not(.force-desktop) thead th,
          #${id}:not(.force-desktop) tbody td {
            font-size: 7.5px !important;
            padding: 3.5px 5px !important;
            padding-top: 3.5px !important;
            padding-bottom: 3.5px !important;
            line-height: 1.15 !important;
            vertical-align: top !important;
          }
          #${id}:not(.force-desktop) thead th {
            font-size: 7px !important;
            letter-spacing: 0.03em !important;
            white-space: nowrap !important;
          }
          #${id}:not(.force-desktop) .invoice-item-title {
            font-size: 8px !important;
            line-height: 1.15 !important;
            margin: 0 !important;
            padding: 0 !important;
          }
          #${id}:not(.force-desktop) .invoice-item-title-main {
            line-height: 1.1 !important;
          }
          #${id}:not(.force-desktop) .invoice-item-sub {
            font-size: 6.5px !important;
            line-height: 1.25 !important;
          }
          #${id}:not(.force-desktop) .invoice-item-tag {
            font-size: 6px !important;
            line-height: 1.15 !important;
          }
          #${id}:not(.force-desktop) tbody td:first-child {
            width: 8% !important;
          }
          #${id}:not(.force-desktop) tbody td:nth-child(2) {
            width: 66% !important;
          }
          #${id}:not(.force-desktop) tbody td:nth-child(3) {
            width: 26% !important;
            white-space: nowrap !important;
            text-align: right !important;
            font-size: 7.5px !important;
          }
          #${id}:not(.force-desktop) .invoice-totals {
            display: flex !important;
            flex-direction: row !important;
            justify-content: space-between !important;
            align-items: flex-start !important;
            gap: 10px !important;
            padding: 8px 0 0 0 !important;
            background: transparent !important;
            border-left: none !important;
            border-right: none !important;
            border-bottom: none !important;
            border-radius: 0 !important;
            margin-bottom: 0 !important;
          }
          #${id}:not(.force-desktop) .invoice-payment-box {
            padding: 6px 8px !important;
          }
          #${id}:not(.force-desktop) .invoice-bank-text {
            font-size: 7.5px !important;
            line-height: 1.25 !important;
          }
          #${id}:not(.force-desktop) .invoice-payment-note {
            font-size: 6.5px !important;
            line-height: 1.25 !important;
          }
          #${id}:not(.force-desktop) .invoice-terms {
            font-size: 6px !important;
            line-height: 1.25 !important;
          }
          #${id}:not(.force-desktop) .invoice-total-panel {
            width: 43% !important;
            min-width: 132px !important;
            max-width: 165px !important;
          }
          #${id}:not(.force-desktop) .invoice-total-row,
          #${id}:not(.force-desktop) .invoice-grand-total,
          #${id}:not(.force-desktop) .invoice-balance-due {
            display: flex !important;
            flex-direction: row !important;
            justify-content: space-between !important;
            align-items: center !important;
            white-space: nowrap !important;
          }
          #${id}:not(.force-desktop) .invoice-total-row,
          #${id}:not(.force-desktop) .invoice-total-row span {
            font-size: 7px !important;
            line-height: 1.2 !important;
            white-space: nowrap !important;
          }
          #${id}:not(.force-desktop) .invoice-total-label {
            font-size: 6.5px !important;
            line-height: 1.15 !important;
            white-space: nowrap !important;
          }
          #${id}:not(.force-desktop) .invoice-grand-val {
            font-size: 8.5px !important;
            line-height: 1.15 !important;
            white-space: nowrap !important;
          }
          #${id}:not(.force-desktop) .invoice-balance-val {
            font-size: 8px !important;
            line-height: 1.15 !important;
            white-space: nowrap !important;
          }
          #${id}:not(.force-desktop) .invoice-signature-section {
            display: grid !important;
            grid-template-columns: repeat(3, minmax(0, 1fr)) !important;
            gap: 8px !important;
            padding: 8px 0 0 0 !important;
            box-shadow: none !important;
            border-left: none !important;
            border-right: none !important;
            border-bottom: none !important;
            border-radius: 0 !important;
          }
          #${id}:not(.force-desktop) .invoice-signature-box {
            height: 36px !important;
            min-height: 36px !important;
            width: 100% !important;
            display: flex !important;
            align-items: center !important;
            justify-content: center !important;
          }
          #${id}:not(.force-desktop) .invoice-signature-img {
            display: block !important;
            height: 32px !important;
            max-height: 32px !important;
            width: auto !important;
            max-width: 100% !important;
            object-fit: contain !important;
            margin: 0 auto !important;
          }
          #${id}:not(.force-desktop) .invoice-signer-name {
            font-size: 7.5px !important;
            line-height: 1.2 !important;
          }
          #${id}:not(.force-desktop) .invoice-footer-note {
            font-size: 6px !important;
            line-height: 1.2 !important;
          }
        }
        .avoid-break {
          page-break-inside: avoid !important;
          break-inside: avoid !important;
        }
        .html2pdf-pad-row td {
          border: none !important;
          padding: 0 !important;
          margin: 0 !important;
          background: transparent !important;
        }

        @media print {
          @page {
            margin: 6mm 8mm !important;
            size: A4 portrait;
          }
          body * { 
            visibility: hidden !important; 
          }
          #${id}, #${id} * { 
            visibility: visible !important; 
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          #${id} {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            border: none !important;
            box-shadow: none !important;
          }
        }
      `;
}
