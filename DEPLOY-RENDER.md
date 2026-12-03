# Publish the web app with Render

The GitHub repository stores the source code. Render runs the app and gives you a public HTTPS link. This project serves its frontend and API from one ASP.NET Core service.

## Create the public site

1. Sign in to Render and connect your GitHub account.
2. In Render, choose **New → Blueprint**.
3. Select `daolequang06/Momo8` and the `main` branch. Render reads `render.yaml` and prepares the web service.
4. Review the service and choose **Apply**. Wait for the first deploy to finish.
5. Open the service URL shown by Render, usually `https://momo7-shop.onrender.com`, and send that link to visitors.

Render will deploy new commits from `main` automatically. No one needs the project folder to visit the live site.

## Free-plan notes

- A free web service goes to sleep after 15 minutes without traffic. The first visit after that can take about a minute to wake it.
- The free plan has no persistent disk. Accounts and app data saved in SQLite can be lost when Render restarts or redeploys the service. Use a paid service with a persistent disk mounted at `/var/data` if the site must keep user data.
- The AI uses its built-in fallback until a `GROQ_API_KEY` is added as a secret environment variable in the Render service settings. Never put the key in GitHub or browser JavaScript.

The included Render configuration uses the free plan for a school/demo deployment. Check Render's current plan and storage prices before upgrading.
