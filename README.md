# Studibou

Static creative studio portfolio. Edit index.html, about/index.html, contact/index.html and work/index.html directly. Each case study lives in work/<slug>/index.html. Shared interactions are in studibou.js, styling in styles.css and images in assets/.

Preview locally with python -m http.server 8080 from this directory. No build or install required.

The GitHub Pages workflow uses main and runs only for a public repository with GitHub Actions selected in Settings → Pages. All site links are relative so the project works under /studibou/.

The contact form opens an email draft addressed to studibou.design@gmail.com. The visitor must send it from their email app. No form data is stored here. This static version does not include the previous server CMS, inbox, rate limiter or email provider.
