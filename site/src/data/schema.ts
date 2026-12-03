// JSON-LD and GEO builders (owner: t-seo). Layout.astro joins every page's JSON-LD into ONE @graph:
// Organization + WebSite + WebPage + BreadcrumbList + the page's own nodes, linked by @id.
// Sources: seo.json json_ld (t-angle), seo-geo-sprint-goal5 Phase 3.1 (entity graph, isBasedOn, speakable).
// Forbidden (BRIEF rule 9, seo.json): AggregateRating, Review, user/install/download counts.
import { brand } from '../config/brand';
import { getServer, type Server } from './servers';
import { pageMeta } from './pages';
import { getJob } from './content';
import { rReportLastmodForPath } from './readinessServers';

/** Date of the last real content review. Used for sitemap lastmod and WebPage dateModified.
 *  Change it only when the content changes (goal5 5.5: no fake freshness). Not the build date. */
export const CONTENT_REVIEWED = '2026-10-30';

/** Pages reviewed after CONTENT_REVIEWED: path -> date of their last real content change (WebPage dateModified + sitemap lastmod). */
export const PAGE_MODIFIED: Record<string, string> = {
  '/services/': '2026-12-02',
  '/services/sample-audit/': '2026-11-27',
  '/free-servers/': '2026-12-03',
  '/terms/': '2026-11-02',
  '/check/': '2026-11-27',
  '/readiness/': '2026-11-27',
  '/pricing/': '2026-12-01',
  '/connect/': '2026-12-01',
  '/servers/invoice/': '2026-12-01',
  '/servers/pdf/': '2026-12-01',
  '/servers/time-tracker/': '2026-12-01',
  '/servers/price-tracker/': '2026-12-01',
  '/servers/bank-statement/': '2026-12-01',
  '/servers/docx/': '2026-12-01',
  '/servers/spreadsheet/': '2026-12-01',
  '/servers/duplicate-invoice-check/': '2026-12-01',
  '/servers/quotes/': '2026-12-01',
  '/servers/three-way-match/': '2026-12-01',
  '/': '2026-11-27',
  '/use-cases/': '2026-11-27',
  '/developers/': '2026-11-27',
  '/for/ops-hr/': '2026-11-27',
  '/use-cases/chase-overdue-invoices/': '2026-11-27',
  '/can-chatgpt/help-with-finances/': '2026-11-27',
  '/can-claude/read-a-scanned-receipt/': '2026-11-27',
  '/can-claude/expense-tracker-freelancers/': '2026-11-27',
  '/can-claude/track-receipts-for-expenses/': '2026-11-27',
  '/servers/stripe-billing/': '2026-11-27',
  '/use-cases/per-diem-travel-allowance/': '2026-11-27',
  '/servers/supplier-statement-check/': '2026-11-27',
  '/servers/': '2026-11-27',
  '/use-cases/track-billable-time-in-claude/': '2026-11-27',
  '/can-cursor/read-excel-files/': '2026-11-27',
  '/can-claude/create-word-documents/': '2026-11-27',
  '/servers/expense-tracker/': '2026-11-27',
  '/use-cases/convert-currency-ecb-rates/': '2026-11-27',
  '/can-claude/currency-converter/': '2026-11-27',
  '/use-cases/merge-pdf-in-claude/': '2026-11-27',
  '/can-claude/create-invoice/': '2026-11-27',
  '/can-claude/time-tracking/': '2026-11-27',
  '/servers/supplier-list/': '2026-11-27',
  '/can-claude/find-overdue-invoices/': '2026-11-27',
  '/can-claude/make-an-inspection-checklist/': '2026-11-27',
  '/can-claude/read-excel-files/': '2026-11-27',
  '/can-claude/convert-currency-at-todays-rate/': '2026-11-27',
  '/can-claude/find-recurring-subscriptions/': '2026-11-27',
  '/use-cases/three-way-match-invoices/': '2026-12-02',
  '/use-cases/find-duplicate-invoices/': '2026-12-02',
  '/use-cases/reconcile-supplier-statement/': '2026-12-02',
  '/use-cases/categorize-bank-statement/': '2026-12-02',
  '/use-cases/edit-excel-files-in-claude/': '2026-12-02',
  '/use-cases/create-invoice-in-claude/': '2026-12-02',
  '/can-claude/hourly-payroll-calculator/': '2026-12-02',
  '/can-claude/us-federal-income-tax-estimate/': '2026-12-02',
  '/can-claude/freelance-contract-template/': '2026-12-02',
  '/can-claude/statement-account-generator/': '2026-12-02',
  '/use-cases/send-a-quote-from-chat/': '2026-12-02',
  '/use-cases/purchase-orders-and-credit-notes/': '2026-12-02',
  '/use-cases/freelance-service-agreement/': '2026-12-02',
  '/use-cases/change-orders/': '2026-12-02',
  '/use-cases/work-orders-and-job-cards/': '2026-12-02',
  '/use-cases/mileage-log-for-taxes/': '2026-12-02',
  '/use-cases/log-expenses-and-receipts/': '2026-12-02',
  '/use-cases/recurring-monthly-invoices/': '2026-12-02',
  '/use-cases/depreciation-schedule/': '2026-12-02',
  '/use-cases/loan-and-lease-amortization/': '2026-12-02',
  '/use-cases/create-word-document-in-claude/': '2026-12-02',
  '/can-chatgpt/create-an-invoice/': '2026-12-02',
  '/can-claude/create-excel-files/': '2026-12-02',
  '/can-claude/make-a-pdf/': '2026-12-02',
  '/can-claude/accounts-receivable-aging/': '2026-12-02',
  '/use-cases/bill-of-sale/': '2026-12-02',
  '/use-cases/sepa-payment-qr-code/': '2026-12-02',
  '/use-cases/petty-cash-reconciliation/': '2026-12-02',
  '/use-cases/employee-leave-tracker/': '2026-12-02',
  '/use-cases/new-hire-onboarding-plan/': '2026-12-02',
  '/use-cases/schedule-across-time-zones/': '2026-12-02',
  '/servers/cash-book/': '2026-12-02',
  '/servers/dunning-letters/': '2026-12-02',
  '/servers/statement-of-account/': '2026-12-02',
  '/servers/payroll/': '2026-12-02',
  '/servers/tax-calc/': '2026-12-02',
  '/servers/billing-docs/': '2026-12-02',
  '/categories/invoicing/': '2026-12-02',
  '/categories/payables/': '2026-12-02',
  '/categories/bookkeeping/': '2026-12-02',
  '/categories/time-expenses/': '2026-12-02',
  '/categories/documents/': '2026-12-02',
  '/categories/contracts-hr/': '2026-12-02',
  '/categories/operations/': '2026-12-02',
  '/categories/purchasing/': '2026-12-02',
  '/servers/office-suite/': '2026-12-02',
  '/servers/receipts/': '2026-12-02',
  '/servers/recurring/': '2026-12-02',
  '/servers/service-agreement/': '2026-12-02',
  '/servers/credit-note/': '2026-12-02',
  '/servers/currency/': '2026-12-02',
  '/servers/budget/': '2026-12-02',
  '/servers/zip/': '2026-12-02',
  '/for/small-business/': '2026-12-02',
  '/for/chatgpt-small-business/': '2026-12-02',
  '/for/bookkeeping/': '2026-12-02',
  '/for/trades-field-service/': '2026-12-02',
  '/for/accountants/': '2026-12-02',
  '/for/freelancers/': '2026-12-02',
  '/connect/claude-desktop/': '2026-12-02',
  '/connect/claude-ai/': '2026-12-02',
  '/connect/claude-code/': '2026-12-02',
  '/connect/cursor/': '2026-12-02',
  '/connect/vs-code/': '2026-12-02',
  '/connect/chatgpt/': '2026-12-02',
  '/connect/windsurf/': '2026-12-02',
  '/connect/paste-a-url/': '2026-12-02',
  '/tools/freelance-rate-calculator/': '2026-12-02',
  '/tools/meeting-time-planner/': '2026-12-02',
  '/tools/per-diem-rates/': '2026-12-02',
  '/use-cases/tailored-resume-and-cover-letter/': '2026-12-02',
  '/use-cases/resize-and-compress-images/': '2026-12-02',
  '/developers/hosted-endpoints/': '2026-12-02',
  '/compare/': '2026-12-02',
  '/compare/zapier-mcp/': '2026-12-02',
  '/compare/composio/': '2026-12-02',
  '/compare/quickbooks-and-xero-mcp/': '2026-12-02',
  '/tools/lease-amortization-schedule/': '2026-12-02',
  '/tools/macrs-depreciation-calculator/': '2026-12-02',
  '/tools/mileage-log-template/': '2026-12-02',
  '/tools/dunning-letter-generator/': '2026-12-02',
  '/categories/web-dev/': '2026-12-02',
  '/categories/calculators/': '2026-12-02',
  '/servers/amortization/': '2026-12-02',
  '/servers/asset-register/': '2026-12-02',
  '/servers/clauses/': '2026-12-02',
  '/servers/purchase-requisition/': '2026-12-02',
  '/servers/work-order/': '2026-12-02',
  '/servers/backlink-checker/': '2026-12-03',
  '/servers/barcode/': '2026-12-03',
  '/servers/bill-of-sale/': '2026-12-03',
  '/servers/calendar/': '2026-12-03',
  '/servers/catalogue/': '2026-12-03',
  '/servers/change-order/': '2026-12-03',
  '/servers/checklist/': '2026-12-03',
  '/servers/delivery-schedule/': '2026-12-03',
  '/servers/deposits/': '2026-12-03',
  '/servers/goods-receipt/': '2026-12-03',
  '/servers/hourly-rate/': '2026-12-03',
  '/servers/image/': '2026-12-03',
  '/servers/job-card/': '2026-12-03',
  '/servers/kanban/': '2026-12-03',
  '/servers/leave/': '2026-12-03',
  '/servers/loan-calculator/': '2026-12-03',
  '/servers/maintenance-log/': '2026-12-03',
  '/servers/mileage-log/': '2026-12-03',
  '/servers/onboarding/': '2026-12-03',
  '/servers/packing-list/': '2026-12-03',
  '/servers/per-diem/': '2026-12-03',
  '/servers/petty-cash/': '2026-12-03',
  '/servers/pomodoro/': '2026-12-03',
  '/servers/resume/': '2026-12-03',
  '/servers/timezone/': '2026-12-03',
  '/can-claude/analyze-excel-file/': '2026-12-03',
  '/can-cursor/edit-word-documents/': '2026-12-03',
  '/can-cursor/read-pdf/': '2026-12-03',
  '/can-chatgpt/open-zip-files/': '2026-12-03',
  '/can-chatgpt/zip-files/': '2026-12-03',
  '/can-chatgpt/create-xlsx-files/': '2026-12-03',
  '/can-chatgpt/create-qr-codes/': '2026-12-03',
  '/can-chatgpt/edit-pdfs/': '2026-12-03',
  '/can-chatgpt/open-pdfs/': '2026-12-03',
  '/can-chatgpt/format-a-word-document/': '2026-12-03',
  '/can-chatgpt/make-a-resume/': '2026-12-03',
  '/can-chatgpt/update-my-resume/': '2026-12-03',
  '/can-chatgpt/keep-track-of-time/': '2026-12-03',
  '/can-chatgpt/know-the-time/': '2026-12-03',
  '/can-chatgpt/do-my-taxes/': '2026-12-03',
  '/can-chatgpt/integrate-with-outlook/': '2026-12-03',
  '/can-chatgpt/edit-photos/': '2026-12-03',
  '/can-claude/read-zip-files/': '2026-12-03',
  '/can-claude/merge-pdfs/': '2026-12-03',
  '/can-claude/split-pdf/': '2026-12-03',
  '/can-claude/stripe/': '2026-12-03',
  '/can-claude/stripe-balance/': '2026-12-03',
  '/can-claude/all-one/': '2026-12-03',
  '/can-claude/freelancer-office-bundle/': '2026-12-03',
  '/can-claude/pdf-invoice-generator-chat/': '2026-12-03',
  '/can-claude/recurring-invoice/': '2026-12-03',
  '/can-claude/monthly-retainer-billing/': '2026-12-03',
  '/can-claude/create-quote/': '2026-12-03',
  '/can-claude/estimate-generator/': '2026-12-03',
  '/can-claude/purchase-order-generator/': '2026-12-03',
  '/can-claude/create-credit-note/': '2026-12-03',
  '/can-claude/credit-note-template/': '2026-12-03',
  '/can-claude/issue-credit-note-vat/': '2026-12-03',
  '/can-claude/three-way-match-invoice-po-receipt/': '2026-12-03',
  '/can-claude/3-way-match-accounts-payable/': '2026-12-03',
  '/can-claude/duplicate-invoice-check/': '2026-12-03',
  '/can-claude/find-duplicate-supplier-invoices/': '2026-12-03',
  '/can-claude/supplier-statement-reconciliation/': '2026-12-03',
  '/can-claude/reconcile-supplier-statement-ledger/': '2026-12-03',
  '/can-claude/categorize-bank-statement-csv/': '2026-12-03',
  '/can-claude/find-recurring-subscriptions-bank-csv/': '2026-12-03',
  '/can-claude/double-entry-ledger/': '2026-12-03',
  '/can-claude/trial-balance-invoices/': '2026-12-03',
  '/can-claude/fixed-asset-register/': '2026-12-03',
  '/can-claude/tax-calculator/': '2026-12-03',
  '/can-claude/gross-net-calculator/': '2026-12-03',
  '/can-claude/billable-hours-tracker/': '2026-12-03',
  '/can-claude/freelance-hourly-rate-calculator/': '2026-12-03',
  '/can-claude/service-agreement-generator/': '2026-12-03',
  '/can-claude/freelance-contract-generator-docx/': '2026-12-03',
  '/can-claude/contract-clause-library/': '2026-12-03',
  '/can-claude/proposal-generator-docx/': '2026-12-03',
  '/can-claude/payment-reminder-letter-template/': '2026-12-03',
  '/can-claude/overdue-invoice-reminder/': '2026-12-03',
  '/can-claude/work-order-software-tradesmen/': '2026-12-03',
  '/developers/tool-contracts/': '2026-12-03',
  '/about/': '2026-12-03',
  '/can-claude/create-a-zip-archive/': '2026-12-03',
  '/can-claude/loan-amortization-schedule/': '2026-12-03',
  '/can-claude/calculate-loan-payment/': '2026-12-03',
  '/can-claude/depreciation-calculator-kst/': '2026-12-03',
  '/can-claude/check-backlink-dofollow/': '2026-12-03',
  '/can-claude/backlink-checker/': '2026-12-03',
  '/can-claude/sepa-payment-qr-code-generator/': '2026-12-03',
  '/can-claude/make-qr-code/': '2026-12-03',
  '/can-claude/bill-sale-generator/': '2026-12-03',
  '/can-claude/car-bill-sale-template/': '2026-12-03',
  '/can-claude/budget/': '2026-12-03',
  '/can-claude/envelope-budget-chat/': '2026-12-03',
  '/can-claude/ics-calendar-free-time-finder/': '2026-12-03',
  '/can-claude/find-double-bookings-calendar/': '2026-12-03',
  '/can-claude/price-list-generator/': '2026-12-03',
  '/can-claude/rate-card-contractors/': '2026-12-03',
  '/can-claude/change-order-template-construction/': '2026-12-03',
  '/can-claude/scope-change-tracking/': '2026-12-03',
  '/can-claude/inspection-checklist-app/': '2026-12-03',
  '/can-claude/opening-closing-checklist/': '2026-12-03',
  '/can-claude/ecb-exchange-rate-date/': '2026-12-03',
  '/can-claude/project-milestone-tracker/': '2026-12-03',
  '/can-claude/deliverables-schedule-template/': '2026-12-03',
  '/can-claude/track-client-deposits/': '2026-12-03',
  '/can-claude/retainer-tracking-freelancer/': '2026-12-03',
  '/can-claude/create-word-document-chat/': '2026-12-03',
  '/can-claude/mileage-log-hmrc-45p/': '2026-12-03',
  '/can-claude/goods-received-note-template/': '2026-12-03',
  '/can-claude/check-delivery-against-purchase-order/': '2026-12-03',
  '/can-claude/how-much-should-i-charge-per/': '2026-12-03',
  '/can-claude/resize-image/': '2026-12-03',
  '/can-claude/compress-image-without-upload/': '2026-12-03',
  '/can-claude/job-card-template-trades/': '2026-12-03',
  '/can-claude/job-sheet-app-plumber/': '2026-12-03',
  '/can-claude/kanban-board/': '2026-12-03',
  '/can-claude/local-task-board/': '2026-12-03',
  '/can-claude/employee-leave-tracker-small-business/': '2026-12-03',
  '/can-claude/pto-tracker/': '2026-12-03',
  '/can-claude/loan-calculator/': '2026-12-03',
  '/can-claude/mortgage-payment-calculator/': '2026-12-03',
  '/can-claude/equipment-maintenance-log/': '2026-12-03',
  '/can-claude/maintenance-tracker/': '2026-12-03',
  '/can-claude/mileage-log/': '2026-12-03',
  '/can-claude/mileage-tracker-taxes/': '2026-12-03',
  '/can-claude/employee-onboarding-checklist/': '2026-12-03',
  '/can-claude/new-hire-onboarding-plan/': '2026-12-03',
  '/can-claude/packing-slip-generator/': '2026-12-03',
  '/can-claude/packing-list-template/': '2026-12-03',
  '/can-claude/merge-pdf/': '2026-12-03',
  '/can-claude/dieta-delegacja-kalkulator/': '2026-12-03',
  '/can-claude/per-diem-calculator-gsa/': '2026-12-03',
  '/can-claude/petty-cash-log-template/': '2026-12-03',
  '/can-claude/petty-cash-reconciliation/': '2026-12-03',
  '/can-claude/pomodoro-planner/': '2026-12-03',
  '/can-claude/pomodoro/': '2026-12-03',
  '/can-claude/track-product-price/': '2026-12-03',
  '/can-claude/price-drop-alert/': '2026-12-03',
  '/can-claude/purchase-requisition-checklist/': '2026-12-03',
  '/can-claude/purchase-approval/': '2026-12-03',
  '/can-claude/parse-receipt/': '2026-12-03',
  '/can-claude/receipt-total-tax/': '2026-12-03',
  '/can-claude/write-resume/': '2026-12-03',
  '/can-claude/tailor-resume-job-description/': '2026-12-03',
  '/can-claude/query-csv/': '2026-12-03',
  '/can-claude/supplier-list/': '2026-12-03',
  '/can-claude/vendor-directory/': '2026-12-03',
  '/can-claude/find-meeting-time-across-time-zones/': '2026-12-03',
  '/can-claude/time-zone-converter/': '2026-12-03',
  '/can-claude/job-sheet-chat/': '2026-12-03',
  '/can-claude/create-zip-file/': '2026-12-03',
  '/can-claude/unzip-safely/': '2026-12-03',
  '/free-servers/gold-price-per-gram-mcp/': '2026-12-03',
  '/free-servers/minimum-wage-mcp/': '2026-12-03',
  '/free-servers/no-tax-on-overtime-mcp/': '2026-12-03',
  '/free-servers/paycheck-calculator-mcp/': '2026-12-03',
  '/free-servers/uk-income-tax-salary-mcp/': '2026-12-03',
  '/free-servers/dscr-loan-calculator-mcp/': '2026-12-03',
  '/free-servers/us-federal-holidays-business-days-mcp/': '2026-12-03',
  '/free-servers/car-loan-interest-deduction-calculator-mcp/': '2026-12-03',
  '/free-servers/section-179-deduction-calculator-mcp/': '2026-12-03',
  '/free-servers/subdomain-finder-mcp/': '2026-12-03',
  '/free-servers/ab-test-sample-size-calculator-mcp/': '2026-12-03',
  '/free-servers/retirement-contribution-limits-2027-mcp/': '2026-12-03',
  '/free-servers/student-loan-repayment-assistance-plan-calculator-mcp/': '2026-12-03',
  '/free-servers/aca-premium-tax-credit-calculator-mcp/': '2026-12-03',
  '/free-servers/estate-gift-tax-exemption-calculator-mcp/': '2026-12-03',
  '/free-servers/uk-statutory-sick-pay-maternity-pay-calculator-mcp/': '2026-12-03',
  '/free-servers/cpi-inflation-calculator-mcp/': '2026-12-03',
  '/free-servers/irs-mileage-rate-per-diem-mcp/': '2026-12-03',
  '/free-servers/ecb-fx-rates-frankfurter-mcp/': '2026-12-03',
  '/free-servers/pubmed-biomedical-literature-mcp/': '2026-12-03',
  '/free-servers/depsdev-oss-supply-chain-mcp/': '2026-12-03',
  '/free-servers/epa-echo-environmental-compliance-mcp/': '2026-12-03',
  '/free-servers/lake-level-mcp/': '2026-12-03',
  '/free-servers/cups-to-grams-mcp/': '2026-12-03',
  '/free-servers/recipe-nutrition-calculator-mcp/': '2026-12-03',
  '/free-servers/ap-score-distributions-mcp/': '2026-12-03',
  '/free-servers/silver-price-per-gram-mcp/': '2026-12-03',
  '/free-servers/river-level-mcp/': '2026-12-03',
  '/free-servers/sat-score-percentiles-mcp/': '2026-12-03',
  '/free-servers/uv-index-today-mcp/': '2026-12-03',
  '/free-servers/drug-shortage-list-mcp/': '2026-12-03',
  '/free-servers/address-to-census-tract-mcp/': '2026-12-03',
  '/free-servers/social-security-cola-2027-mcp/': '2026-12-03',
  '/free-servers/i-bond-rate-mcp/': '2026-12-03',
  '/free-servers/mortgage-rates-today-mcp/': '2026-12-03',
  '/free-servers/usps-holiday-shipping-deadlines-mcp/': '2026-12-03',
  '/free-servers/heating-oil-propane-prices-mcp/': '2026-12-03',
  '/free-servers/postage-stamp-price-mcp/': '2026-12-03',
  '/free-servers/tax-brackets-standard-deduction-2027-mcp/': '2026-12-03',
  '/free-servers/gas-prices-today-mcp/': '2026-12-03',
  '/free-servers/tide-times-tide-tables-mcp/': '2026-12-03',
  '/free-servers/treasury-yields-rates-today-mcp/': '2026-12-03',
  '/free-servers/prime-rate-sofr-fed-funds-rate-today-mcp/': '2026-12-03',
  '/free-servers/border-wait-times-canada-mexico-mcp/': '2026-12-03',
  '/free-servers/airport-delays-faa-status-mcp/': '2026-12-03',
  '/free-servers/last-frost-date-hardiness-zone-mcp/': '2026-12-03',
  '/free-servers/covid-flu-rsv-wastewater-levels-mcp/': '2026-12-03',
  '/free-servers/fuel-economy-gas-mileage-mpg-mcp/': '2026-12-03',
  '/free-servers/flood-zone-lookup-fema-flood-map-mcp/': '2026-12-03',
  '/free-servers/nursing-home-ratings-medicare-care-compare-mcp/': '2026-12-03',
  '/free-servers/measles-cases-by-state-outbreak-mcp/': '2026-12-03',
  '/free-servers/hospital-ratings-cms-star-ratings-mcp/': '2026-12-03',
  '/free-servers/avalanche-forecast-danger-rating-mcp/': '2026-12-03',
  '/free-servers/egg-prices-grocery-prices-mcp/': '2026-12-03',
  '/free-servers/restaurant-health-inspection-scores-mcp/': '2026-12-03',
  '/free-servers/snow-depth-snowpack-snotel-mcp/': '2026-12-03',
  '/free-servers/home-health-hospice-ratings-care-compare-mcp/': '2026-12-03',
  '/free-servers/nhtsa-vehicle-recalls-vin-mcp/': '2026-12-03',
  '/free-servers/fdic-bank-health-financials-mcp/': '2026-12-03',
  '/free-servers/fema-disaster-declarations-aid-mcp/': '2026-12-03',
  '/free-servers/sec-edgar-filings-10k-8k-mcp/': '2026-12-03',
  '/free-servers/federal-register-regulations-mcp/': '2026-12-03',
  '/free-servers/fda-drug-device-recalls-openfda-mcp/': '2026-12-03',
  '/free-servers/clinicaltrials-gov-biotech-studies-mcp/': '2026-12-03',
  '/free-servers/cisa-kev-nvd-cve-vulnerability-mcp/': '2026-12-03',
  '/free-servers/world-bank-macro-indicators-mcp/': '2026-12-03',
  '/free-servers/openalex-scientific-research-mcp/': '2026-12-03',
  '/free-servers/osv-supply-chain-vulnerabilities-mcp/': '2026-12-03',
  '/free-servers/gleif-lei-corporate-entities-mcp/': '2026-12-03',
  '/free-servers/us-treasury-fiscal-data-mcp/': '2026-12-03',
  '/free-servers/crossref-doi-scholarly-metadata-mcp/': '2026-12-03',
  '/free-servers/usaspending-federal-contracts-grants-mcp/': '2026-12-03',
  '/free-servers/arxiv-preprints-research-mcp/': '2026-12-03',
  '/free-servers/europepmc-life-sciences-mcp/': '2026-12-03',
  '/free-servers/pubchem-chemical-compounds-mcp/': '2026-12-03',
  '/free-servers/uniprot-protein-biology-mcp/': '2026-12-03',
  '/free-servers/fdic-bank-failures-institutions-mcp/': '2026-12-03',
  '/free-servers/cfpb-consumer-complaints-mcp/': '2026-12-03',
  '/free-servers/imf-global-macro-datamapper-mcp/': '2026-12-03',
  '/free-servers/eurostat-eu-macro-statistics-mcp/': '2026-12-03',
  '/free-servers/ietf-rfc-internet-standards-mcp/': '2026-12-03',
  '/free-servers/pypi-package-metadata-releases-mcp/': '2026-12-03',
  '/free-servers/npm-registry-package-analytics-mcp/': '2026-12-03',
  '/free-servers/crates-io-rust-ecosystem-mcp/': '2026-12-03',
  '/free-servers/usgs-earthquakes-water-hazards-mcp/': '2026-12-03',
  '/free-servers/nws-noaa-weather-alerts-mcp/': '2026-12-03',
  '/free-servers/open-meteo-climate-solar-energy-mcp/': '2026-12-03',
  '/free-servers/gbif-biodiversity-esg-species-mcp/': '2026-12-03',
  '/free-servers/raw-to-cooked-weight-mcp/': '2026-12-03',
  '/free-servers/vegetable-yield-percentage-mcp/': '2026-12-03',
  '/free-servers/aurora-forecast-kp-index-mcp/': '2026-12-03',
  '/free-servers/powerball-mega-millions-winning-numbers-mcp/': '2026-12-03',
  '/r/ai-kyras-kyras/': '2026-12-03',
  '/r/io-inboxguard-email-deliverability/': '2026-12-03',
  '/r/com-almmity-api-pl-firmy/': '2026-12-03',
  '/r/com-leadsapp-leadsapp/': '2026-12-03',
  '/r/com-sellerprofitdoctor-free-tools/': '2026-12-03',
  '/r/ai-funkel-funkel/': '2026-12-03',
  '/r/com-tgpaybot-merchant-api/': '2026-12-03',
  '/r/com-expiryowl-expiryowl/': '2026-12-03',
  '/r/ai-radiusos-www-crm/': '2026-12-03',
  '/r/com-datanexusmcp-mcp-server/': '2026-12-03',
  '/r/io-usefulapi-smartaccounts/': '2026-12-03',
  '/r/io-usefulapi-maidcentral/': '2026-12-03',
  '/r/com-contrastcyber-api/': '2026-12-03',
  '/r/com-scaledpapers-scaledpapers/': '2026-12-03',
  '/r/ai-earlyleads-earlyleads/': '2026-12-03',
  '/r/com-adscove-adscove/': '2026-12-03',
  '/r/com-hi-daniel-techspy-techspy/': '2026-12-03',
  '/r/ai-proreach-outreach/': '2026-12-03',
  '/r/com-pingvera-monitoring/': '2026-12-03',
  '/r/com-sendquotenow-quote-engine/': '2026-12-03',
  '/r/com-howtocalculateaninvoice-www-invoicing/': '2026-12-03',
  '/r/com-a2awire-data-cve-security-advisory-vulnerability-database/': '2026-12-03',
  '/r/io-usefulapi-famly/': '2026-12-03',
  '/r/io-usefulapi-invoiced/': '2026-12-03',
  '/r/io-usefulapi-basis-theory/': '2026-12-03',
  '/r/io-usefulapi-chargeover/': '2026-12-03',
  '/r/io-usefulapi-szamlazz-hu/': '2026-12-03',
  '/r/io-usefulapi-upcloud/': '2026-12-03',
  '/r/com-getcleed-linkedin-buying-signals/': '2026-12-03',
  '/r/io-uptimeify-mcp-server/': '2026-12-03',
  '/r/com-tlsradar-tlsradar/': '2026-12-03',
  '/r/com-krosos-krosos/': '2026-12-03',
  '/r/ai-caybl-caybl/': '2026-12-03',
  '/r/ai-cordex-app-cordex/': '2026-12-03',
  '/r/ai-fireflies-fireflies/': '2026-12-03',
  '/r/ai-generaldispatch-general-dispatch/': '2026-12-03',
  '/r/ai-saifs-lead-intelligence/': '2026-12-03',
  '/r/ai-tailortalk-tailortalk/': '2026-12-03',
  '/r/ai-the-meridian-meridian/': '2026-12-03',
  '/r/com-aeroleads-mcp/': '2026-12-03',
  '/r/io-alls-well-monitoring/': '2026-12-03',
  '/r/com-chatterapi-mcp/': '2026-12-03',
  '/r/com-grisoco-audits/': '2026-12-03',
  '/r/ai-lateos-soar-record-gateway/': '2026-12-03',
  '/r/com-agentbrink-www-mcp/': '2026-12-03',
  '/r/com-revorbit-crm/': '2026-12-03',
  '/r/io-jahresabschluss-buchhaltung/': '2026-12-03',
  '/r/com-adpeekly-linkedin-ads-library/': '2026-12-03',
  '/r/com-africacompliancedata-africa-compliance-data/': '2026-12-03',
  '/r/com-foxyinvoice-foxyinvoice/': '2026-12-03',
  '/r/com-leadfriendly-lead-friendly/': '2026-12-03',
  '/r/com-paddle-mcp-sandbox/': '2026-12-03',
  '/r/com-opnplatform-packindex/': '2026-12-03',
  '/r/com-tapeperp-tape/': '2026-12-03',
  '/r/com-triplicatedocs-triplicate/': '2026-12-03',
  '/r/io-usefulapi-agendapro/': '2026-12-03',
  '/r/io-usefulapi-awtomic/': '2026-12-03',
  '/r/io-usefulapi-kiwihr/': '2026-12-03',
  '/r/io-usefulapi-yuki/': '2026-12-03',
  '/r/com-coveragecat-insurance/': '2026-12-03',
  '/r/ai-haggl-haggl/': '2026-12-03',
  '/r/ai-letsship-ship/': '2026-12-03',
  '/r/io-usefulapi-bookeo/': '2026-12-03',
  '/r/io-usefulapi-gingr/': '2026-12-03',
  '/r/io-usefulapi-officernd/': '2026-12-03',
  '/r/io-usefulapi-smartbill/': '2026-12-03',
  '/r/io-usefulapi-sorry-app/': '2026-12-03',
  '/r/io-usefulapi-teachworks/': '2026-12-03',
  '/r/ai-gosummer-summer/': '2026-12-03',
  '/r/com-outreach2day-mcp/': '2026-12-03',
  '/r/io-usefulapi-captivate/': '2026-12-03',
  '/r/com-adcritter-mcp-dev/': '2026-12-03',
  '/r/com-westerncontainersales-wcs/': '2026-12-03',
  '/r/ai-subpay-invoice-reader/': '2026-12-03',
  '/r/io-sota-mcp/': '2026-12-03',
  '/r/com-jojapi-linkdapi-the-best-linkedin-professional-data-api/': '2026-12-03',
};
export const modifiedFor = (path: string): string => PAGE_MODIFIED[path] ?? rReportLastmodForPath(path) ?? CONTENT_REVIEWED;

type Node = Record<string, unknown>;
const FORBIDDEN = new Set(['AggregateRating', 'Review']);

export const ids = (site: URL) => ({
  org: new URL('/#organization', site).href,
  website: new URL('/#website', site).href,
});

export function organizationNode(site: URL): Node {
  return {
    '@type': 'Organization',
    '@id': ids(site).org,
    name: brand.name,
    url: site.href,
    description: brand.description,
    logo: { '@type': 'ImageObject', url: new URL('/favicon.svg', site).href },
    sameAs: [brand.links.github],
    knowsAbout: ['Model Context Protocol', 'MCP servers', 'Claude connectors', 'invoicing', 'bookkeeping', 'accounts payable', 'PDF documents'],
  };
}

export function websiteNode(site: URL): Node {
  return { '@type': 'WebSite', '@id': ids(site).website, name: brand.name, url: site.href, inLanguage: 'en', publisher: { '@id': ids(site).org } };
}

/** Public spec of a server: the tool list every claim on the page is checked against (BRIEF rule 9). */
// These servers have no SPEC.md in the public repo (checked 2026-10-30, git tree of theluckystrike/mcp-servers).
// Their tool list comes from the source file (BRIEF section 8).
const NO_SPEC: Record<string, string> = {
  budget: 'src/index.js', 'loan-calculator': 'src/index.js', 'office-suite': 'src/index.ts', payroll: 'src/index.js',
  pomodoro: 'src/index.js', receipts: 'src/index.js', 'stripe-billing': 'src/index.js', 'tax-calc': 'src/index.js',
};
export function specUrl(s: Server): string {
  if (s.satellite) return s.repo || brand.links.github;
  return `${brand.links.github}/blob/main/servers/${s.id}/${NO_SPEC[s.id] ?? 'SPEC.md'}`;
}
export const specName = (s: Server): string =>
  s.satellite ? `${s.name} source repository` : NO_SPEC[s.id] ? `${s.name} source code (${NO_SPEC[s.id]})` : `${s.name} tool specification (SPEC.md)`;

/** GEO citation block for a job or answer page: one quotable answer, the keyword it targets, and its source.
 *  The answer text is the page's visible 40-word answer (JobPage.astro), so schema and HTML say the same thing. */
export interface Citation { text: string; keyword: string; sources: { name: string; url: string }[] }
export function citationFor(pagePath: string): Citation | null {
  const p = pageMeta(pagePath);
  if (!p || !['use-case', 'answer'].includes(p.page_type)) return null;
  const text = getJob(pagePath)?.answer?.trim();
  if (!text) return null;
  const servers = p.servers.map((id) => getServer(id)).filter((s): s is Server => Boolean(s));
  return {
    text,
    keyword: p.primary_keyword || p.h1,
    sources: servers.map((s) => ({ name: specName(s), url: specUrl(s) })),
  };
}

interface PageInput {
  url: string;
  title: string;
  description: string;
  hasBreadcrumb: boolean;
  /** CSS selector of the visible quotable answer, when the page has one. */
  speakable?: string;
  citation?: Citation | null;
}

export function webPageNode(site: URL, p: PageInput): Node {
  return {
    '@type': 'WebPage',
    '@id': `${p.url}#webpage`,
    url: p.url,
    name: p.title,
    description: p.description,
    inLanguage: 'en',
    isPartOf: { '@id': ids(site).website },
    publisher: { '@id': ids(site).org },
    dateModified: modifiedFor(new URL(p.url).pathname),
    primaryImageOfPage: { '@type': 'ImageObject', url: new URL('/og.png', site).href, width: 1200, height: 630 },
    ...(p.hasBreadcrumb ? { breadcrumb: { '@id': `${p.url}#breadcrumb` } } : {}),
    ...(p.speakable ? { speakable: { '@type': 'SpeakableSpecification', cssSelector: [p.speakable] } } : {}),
    ...(p.citation?.sources.length
      ? { isBasedOn: p.citation.sources.map((s) => ({ '@type': 'CreativeWork', name: s.name, url: s.url })) }
      : {}),
  };
}

export function breadcrumbNode(site: URL, url: string, crumbs: { name: string; path: string }[]): Node {
  return {
    '@type': 'BreadcrumbList',
    '@id': `${url}#breadcrumb`,
    itemListElement: [{ name: 'Home', path: '/' }, ...crumbs].map((c, i) => ({
      '@type': 'ListItem', position: i + 1, name: c.name, item: new URL(c.path, site).href,
    })),
  };
}

/** Clean one page node and link it to the entity graph. Returns null for nodes we must not emit. */
function linkNode(n: Node, site: URL, url: string): Node | null {
  const { '@context': _ctx, ...o } = n;
  const t = String(o['@type'] ?? '');
  if (!t || FORBIDDEN.has(t)) return null;
  const org = { '@id': ids(site).org };
  if (t === 'FAQPage') {
    const qs = (o.mainEntity as Node[] | undefined)?.filter((q) => q?.name && (q.acceptedAnswer as Node | undefined)?.text);
    if (!qs?.length) return null;
    return { ...o, mainEntity: qs, '@id': `${url}#faq`, isPartOf: { '@id': `${url}#webpage` } };
  }
  if (t === 'SoftwareApplication' || t === 'WebApplication') {
    const offers = (Array.isArray(o.offers) ? o.offers : o.offers ? [o.offers] : []) as Node[];
    // Server entity (@id = /servers/<id>/#app): add its page, spec, npm package and real tool names (seo.json: codeRepository via sameAs).
    const sid = /\/servers\/([^/]+)\/#app$/.exec(String(o['@id'] ?? ''))?.[1];
    const srv = sid ? getServer(sid) : undefined;
    const extra: Node = srv ? {
      url: new URL(`/servers/${srv.id}/`, site).href,
      description: o.description ?? srv.tagline,
      sameAs: [specUrl(srv), ...(srv.npm ? [`https://www.npmjs.com/package/${srv.npm}`] : [])],
      featureList: srv.tools.filter((x) => !x.name.startsWith('license_')).slice(0, 30).map((x) => x.name).join(', '),
      ...(srv.version ? { softwareVersion: srv.version } : {}),
    } : {};
    const sameAs = [...new Set([...((extra.sameAs as string[]) ?? []), ...[o.sameAs ?? []].flat().map(String)])];
    return {
      ...extra,
      ...o,
      ...(sameAs.length ? { sameAs } : {}),
      publisher: o.publisher ?? org,
      isAccessibleForFree: offers.some((x) => String(x.price) === '0') || undefined,
      offers: offers.filter((x) => x.price != null && x.price !== '' && !Number.isNaN(Number(x.price))).map((x) => ({ ...x, priceCurrency: x.priceCurrency ?? 'USD', seller: org })),
    };
  }
  if (t === 'Article' || t === 'TechArticle') {
    return { ...o, author: o.author ?? org, publisher: o.publisher ?? org, dateModified: o.dateModified ?? CONTENT_REVIEWED, mainEntityOfPage: { '@id': `${url}#webpage` } };
  }
  if (t === 'HowTo') {
    const step = (o.step as Node[] | undefined)?.filter((s) => s?.text);
    if (!step?.length) return null;
    return { ...o, step };
  }
  if (t === 'BreadcrumbList') return null; // Layout builds the one breadcrumb from `crumbs`.
  return o;
}

/** The single JSON-LD document for a page. */
export function buildGraph(site: URL, page: PageInput, crumbs: { name: string; path: string }[], extra: Node[]): Node {
  const webPage = webPageNode(site, page);
  const nodes: Node[] = [organizationNode(site), websiteNode(site), webPage];
  if (crumbs.length) nodes.push(breadcrumbNode(site, page.url, crumbs));
  for (const n of extra) {
    // A CollectionPage is this page: fold it into the WebPage node instead of a second page entity.
    if (n['@type'] === 'CollectionPage') { webPage['@type'] = 'CollectionPage'; if (n.name) webPage.name = n.name; continue; }
    const x = linkNode(n, site, page.url);
    if (x) nodes.push(JSON.parse(JSON.stringify(x))); // drops undefined keys
  }
  return { '@context': 'https://schema.org', '@graph': nodes };
}
