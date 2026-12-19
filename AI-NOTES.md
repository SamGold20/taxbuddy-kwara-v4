# AI notes

## Agents and tools

- Claude (claude.ai chat): first version, research, tests, audit of version 3.
- ChatGPT Plus: further development of version 3. including responsive UI design, accessibility features, animated illustrations, invoice-style record keeping, chatbot integration, research for 46 FAQs, and desktop and mobile functionality testing.
- OpenAI API: optional online chat in the local server only.


## Log

| Step | What the agent did | How it was checked | Result |
|---|---|---|---|
| 1 | Suggested ideas, then built a first question-and-answer tax checker with a test panel | Ten test cases worked out by hand before the page was written | Landing page, menu, checker, calculator, filing guide and records |
| 2 | Early draft treated the 0% rate as applying to small traders | Research showed sole traders pay personal income tax | Entity type became the first question |
| 3 | Filing dates and the 1% presumptive tax were added from research | Dates, penalty and presumptive tax were checked against news reports and official statements. A Kwara-specific extension claim could not be confirmed and was left out | Dates and presumptive tax added |
| 4 | Version 3 added records, trades, Tax ID guide, chat guide, rent relief and an optional online chat | Rent relief (20% of rent, capped at ₦500,000) checked against published sources. The ₦6m profit with ₦1m rent case gives ₦834,000, matching a published example | Rent relief confirmed |
| 5 | Audit of version 3 found professional services were ignored for companies, a test had been changed to expect the wrong answer, and the ₦50m / ₦100m conflict had been collapsed | Compared with section 202 of the Nigeria Tax Act and section 147 of the Administration Act as reported by several sources | Fixed: professional services excluded, uncertain band restored, 17 tests |

## Fill in by hand

- [12:43:07] The time you started building at the venue
- [Asked ChatGPT to improve the interface, accessibility, responsive navigation, animated illustrations, invoice-style records, tax FAQs and chatbot integration. It wrote the corresponding HTML, CSS, JavaScript and optional Python backend.] Which parts ChatGPT wrote, and what you asked it
- [I identified incorrect default dark mode, hidden navigation, oversized institution logos and missing button hover highlights. I instructed ChatGPT to correct these issues, enforce light mode by default, keep navigation visible, resize and centre the logos, and add interactive button highlights.] Bugs you found yourself and how you fixed them
