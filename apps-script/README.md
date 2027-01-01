# Leximo tester signup mailer

## Active deployment

The French and English signup forms submit to the public Google Apps Script web app below. Each form keeps its own page language and offers 11 preferred email-reply languages. The selected reply language is included in the notification sent to `ansgardsgames@gmail.com`; the applicant's address is set as Reply-To. It does not send an extra confirmation email to the applicant.

`https://script.google.com/macros/s/AKfycbwK_IXWCdKjArE7rHoLS_yeQTS05dGHdk_HnCSYzJk1xuOthrgY5k56_HQGIBbiMyct/exec`

The endpoint is public by design so applicants can submit without signing in to Google. It accepts only the email address, language, and two required consent fields. A hidden honeypot is ignored, and repeat submissions from the same address are suppressed for 15 minutes.

## Updating the deployed script

1. Open the **Leximo — inscriptions testeurs** project in the Ansgards Google account.
2. Update `Code.gs` and save.
3. Choose **Deploy → Manage deployments**, edit the existing web app deployment, select **New version**, and deploy.
4. Keep the existing web app URL. The two signup pages already point to it.

The current deployment runs as the Ansgards account and is accessible to **Anyone**. Google Apps Script sends the notification using that account's mail quota.

## Recreating the deployment

1. Create a standalone project at `script.google.com` in the Ansgards account and paste in `Code.gs`.
2. Choose **Deploy → New deployment → Web app**.
3. Set **Execute as** to the signed-in Ansgards account and **Who has access** to **Anyone**.
4. Deploy and grant the mail-sending permission when Google requests it.
5. Copy the `/exec` URL into the `action` attribute of `dist/testeurs.html` and `dist/testers.html`, then publish the static site.

The handler checks both required consent fields, validates the address and selected reply language, rate-limits duplicate notifications, and returns a French or English success/failure page based on the form the applicant used. Selecting an email language does not switch the page language.



The signup dropdown lists 70+ languages by their native names, plus an `Other` option with a custom label. This only records the applicant’s preferred email reply language; it never changes the French or English page language.
