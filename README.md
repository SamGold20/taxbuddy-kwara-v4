# TaxBuddy Kwara · Hackathon prototype

https://samgold20.github.io/taxbuddy-kwara-v4/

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

Learn and chat share 46 source-linked scenarios and app instructions in script.js. The company size check follows section 202 of the Nigeria Tax Act (₦50 million), excludes professional services, and shows both outcomes between ₦50 million and ₦100 million, where section 147 of the Administration Act uses a different figure. The VAT check flags the conflicting asset boundary. This is a preliminary estimate, not a return. Review rules, dates, penalties and conflicting thresholds with the relevant authorities before any public use. The guide cannot submit tax filings. Official bodies are linked by name only. No logos or emblems are used and no endorsement is implied.

## AI agents and tools used

- **Claude (Anthropic), claude.ai chat:** first working version (question flow, rules engine, test panel, landing page and menu), tax research and source checks, hand-worked test cases, and a code and rules audit of version 3.
- **ChatGPT Plus (OpenAI):** further development of version 3. 
I asked it to improve the user interface and accessibility, implement light and dark modes, animated illustrations, responsive navigation, adjustable text sizes, an invoice-style record keeper, an interactive filing guide, official resource links, and a chatbot with 46 researched FAQs and an optional OpenAI API backend, and to test the functionality across desktop and mobile layouts.
- **OpenAI API (default model gpt-5-mini), through the optional local server:** powers the optional online chat only. It does not run on the hosted demo.

Checks and fixes after the audit: professional services businesses are now excluded from the small company rate, the ₦50 million to ₦100 million company range shows both outcomes, tests were corrected to match the law, and official logos were replaced with text links. See AI-NOTES.md.

## Open-source code and third-party assets

No libraries. Fonts only: Fraunces and IBM Plex Sans, loaded from Google Fonts (SIL Open Font License).

## Hosted demo

The hosted demo runs the built-in guide only. Online chat needs the local server and a personal API key, so it is not available on the public link.
