# TaxBuddy Kwara

**Kwara AI Summit 2.0 · GOVERN · Hackathon prototype**

[Open the demo](https://samgold20.github.io/taxbuddy-kwara-v4/) · [See the AI development notes](AI-NOTES.md)

A trader in Kwara may know the day’s sales without knowing which expenses count, which tax applies or when to file. TaxBuddy walks small business owners through the questions in plain English. It estimates tax, explains uncertainties and gives users a filing checklist.

## Try a fictional business

1. Choose **Check my tax** and select a sole trader who does not provide professional services.
2. Enter ₦10 million in yearly sales, ₦6 million in profit and ₦1 million in eligible home rent. Enter digits in the form.
3. Check the ₦200,000 rent deduction and ₦834,000 estimate before other deductions or credits. Open the filing guide to review the next steps.

Use fictional data for demonstrations. The website cannot file a return or issue an official assessment.

## Why some estimates need confirmation

The [National Assembly copy of the Nigeria Tax Act](https://www.nass.gov.ng/documents/download/11249#page=129) gives a ₦100 million annual turnover ceiling. The [LIRS-hosted copy](https://lirs.gov.ng/assets/docs/Gazette%20-%20NIGERIA%20TAX%20ACT%2C%202025.pdf#page=126) gives ₦50 million and excludes professional services. Both cap fixed assets at ₦250 million. The checker shows both illustrations when the difference affects the result. Ask NRS to confirm which applies before filing.

VAT is a separate test. At exactly ₦250 million in fixed assets, the [National Assembly](https://nass.gov.ng/documents/download/11250#page=76) and [NRS](https://www.nrs.gov.ng/uploads/NIGERIA_TAX_ADMINISTRATION_ACT_2025_8c945071a7.pdf#page=73) copies of the Administration Act differ. The guide flags this boundary.

## Try it locally

Open index.html in a browser. Keep style.css and script.js beside it. The built-in chat guide recognises common topics and links to the relevant tools. No key is needed for that mode.

## Enable optional online chat on Windows

1. Install Python 3.10 or newer. Extract the whole ZIP before running it.
2. Double-click Start-TaxBuddy.bat. Alternatively, run python server.py in the extracted folder.
3. Enter your OpenAI API key at the hidden prompt. An existing OPENAI_API_KEY environment variable is also supported. Press Enter without a key to use the built-in guide only. Keep this window open.
4. Open http://127.0.0.1:8765 if the browser did not open. Click Ask TaxBuddy and select Use online AI. Send a question. Check linked official sources before relying on a response.
5. Press Ctrl+C in the server window to stop. Never put a key in the HTML or share it with judges.

Online mode requires an internet connection, API access and available billing. Each question requests a web search limited to selected official domains. Usage can incur charges. The server sends your question and up to three prior online exchanges to OpenAI. Turning online mode off clears that context. Do not type private details. The app never automatically attaches your ledger. Google Fonts may load when online.

## Development

Edit index.html for structure, style.css for presentation, script.js for the tax engine, records and guide, and server.py for the optional OpenAI Responses integration. No third-party Python packages required. The server binds only to the local computer. Add authentication, rate limits, privacy controls and operational monitoring before deploying publicly.

Every reload starts in light mode. Dark mode lasts while navigating the current page. Your text size, checklist and saved records live in this browser and origin. Different ports, file paths and browser profiles may have separate storage. For existing test data use the same browser and local server address as before. Previous single-amount entries show quantity one. New entries save one row per item. Use a single accounting period for totals.

## Verification

Try two rows, 3 bags at ₦1,500 and 2 bars at ₦23.55. The total should be ₦4,547.10. Save as money in. Add ₦3,000 money out and check that profit shows ₦1,547.10. Try Use in calculator. Built-in test cases are in Learn.

Learn and the built-in guide use the same 46 entries. Built-in tests check software behaviour. They cannot resolve differences between official documents.

Review rules, dates, penalties and conflicting thresholds with the relevant authorities before any public use. The guide cannot submit tax filings. Official bodies are linked by name only. No logos or emblems are used and no endorsement is implied.

## AI agents and tools used

- **Claude (Anthropic), claude.ai chat:** first working version (question flow, rules engine, test panel, landing page and menu), tax research and source checks, hand-worked test cases, and a code and rules audit of version 3.
- **ChatGPT Plus (OpenAI):** further development of version 3. 
I asked it to improve the user interface and accessibility, implement light and dark modes, animated illustrations, responsive navigation, adjustable text sizes, an invoice-style record keeper, an interactive filing guide, official resource links, and a chatbot with 46 researched FAQs and an optional OpenAI API backend, and to test the functionality across desktop and mobile layouts.
- **OpenAI API (default model gpt-5-mini), through the optional local server:** powers the optional online chat only. It does not run on the hosted demo.

The [development log](AI-NOTES.md) records the audit findings, corrections and fictional test cases.

## Open-source code and third-party assets

No libraries. Fonts only: Fraunces and IBM Plex Sans, loaded from Google Fonts (SIL Open Font License).

## Hosted demo

The hosted demo runs the built-in guide only. Online chat needs the local server and a personal API key, so it is not available on the public link.
