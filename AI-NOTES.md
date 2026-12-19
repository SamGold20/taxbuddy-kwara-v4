# How I built and checked TaxBuddy Kwara

I recorded my venue start time as **12:43:07**. I chose to focus on small traders because a business owner can have substantial sales and still make very little profit.

## Tools and instructions

- **Claude** helped build the first question flow, rules engine, landing page and tests. I asked it to research tax guidance and audit version 3.
- **ChatGPT Plus** wrote and revised HTML, CSS, JavaScript and the optional Python server. I requested clearer navigation, accessible themes, itemised records and practical tax answers. After the audit, I asked it to correct errors without expanding the feature set.
- **OpenAI API** powers the optional local online mode. The public demo uses built-in answers and calculations.

## Decisions and checks

I caught a dark theme that persisted after reload, hidden navigation, oversized logos and weak hover feedback. I asked for light mode on each load, visible navigation and highlighted controls. The final design links to public institutions by name.

The early checker treated some sole traders like companies. The revised flow asks for business structure first. The initial work included ten hand-worked cases. The current test panel contains 17 cases. A proposed Kwara deadline extension was left out because it could not be verified.

An early audit recommended a blanket exclusion for professional services. A later comparison found different wording in the two copies of the Tax Act linked in the [README](README.md). The checker now flags cases where that difference changes the answer. A VAT exclusion alone does not settle company income tax.

## Regression checks performed with ChatGPT

| Sample input | Expected behaviour |
| --- | --- |
| ₦6 million annual profit and ₦1 million eligible rent as a sole trader | Deduct ₦200,000 and estimate ₦834,000 before other reliefs or credits. |
| Trading company with ₦80 million turnover, ₦20 million assets and ₦6 million taxable profit | Show alternative estimates of ₦0 and ₦1.8 million and refer to NRS. |
| Consulting company with ₦30 million sales and ₦5 million assets | Show the disagreement over company status and evaluate VAT separately. |
| Small company question with ₦150 million turnover | Use the submitted sales figure instead of the ₦80 million FAQ example. |
| Newly incorporated company asking when to file | Explain the earlier of the two first-return deadlines. |
| Loss of ₦2 million | Distinguish a loss from positive taxable income and explain filing separately. |
| Trader with ₦5 million in sales | Ask for business structure and the missing figures before estimating tax. |

These checks use fictional data. The built-in chat matches topics and can misunderstand unfamiliar phrasing. The optional online mode needs separate testing with a live API key.
