# FBC Delivery Hub (version 1.2)

A team-only site for the people who deliver Frontier AI Build Challenges (FBCs). Every page and graphic in this repository is encrypted. Open the site and enter the team access code to read it. Ask the FBC delivery lead for the code.

## Publish on GitHub Pages

1. Create a repository under your GitHub account and upload the contents of this folder, including `.nojekyll`.
2. Open **Settings > Pages**. Under **Build and deployment**, choose **Deploy from a branch**, select `main` and `/ (root)`, and save.
3. After a minute or two the site is live at `https://<account>.github.io/<repository>/`. Open it, enter the code and check a few pages.

## How the lock works

- `index.html` is the landing page. The code unlocks a site key in the browser (PBKDF2 with SHA-256, then AES-GCM). Every other page, and every download in `img/`, is decrypted with that key.
- The browser remembers the key on the device, or only for the session if you clear **Remember on this device**. **Lock** in the top bar forgets it.
- Not locked: `index.html`, `gate.js`, `config.js`, this README, the landing graphic and the file names. Keep event details and customer names out of `config.js` and this README.
- Never commit the access code or the build files that hold it.
- The site needs a modern browser. It works best from the hosted site (https). From a local folder, use Microsoft Edge or Chrome; downloads work only on the hosted site.

To change the code, rebuild the site with a new code. The rebuild also makes a new site key, so every device has to enter the new code.
