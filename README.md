# BuddyHub Hybrid — Time Zone Update v6
Upload all the files in this folder directly to the existing GitHub Pages repository root. This build uses flat PNG paths to match the current repository. No nested icon folder, extra build step, new Worker, or database migration is required.

After GitHub Pages finishes deploying, reload the published app online. Look for “Time zone update · v6” on the sign-in screen or workspace footer. Sign in using the existing Cloudflare Worker address and your existing account. Use the top-bar PHT/ET selector or Settings > Display time zone.

The selected time zone changes the display of shift previews, attendance, and chat timestamps. Manual input and payroll work dates remain Philippine time. Access controls, database, and pending local records are unchanged. Do not clear site storage or commit any secrets or private backup files to GitHub.
