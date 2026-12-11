# Publish this repository to GitHub

The local project is prepared on the `main` branch with an initial commit. To publish it:

1. Sign in to GitHub and open <https://github.com/new>.
2. Create a repository named `lumixor-optical-choreography`.
3. Choose **Private** initially (recommended until you decide to publish the product concept publicly).
4. Do not initialize it with a README, `.gitignore` or license; this project already contains those files.
5. In PowerShell, from this extracted project folder, add your remote and push:

```powershell
git remote add origin https://github.com/YOUR_GITHUB_USERNAME/lumixor-optical-choreography.git
git push -u origin main
```

Replace `YOUR_GITHUB_USERNAME` with your GitHub username. Git may open a browser window for GitHub authentication. Never paste a personal access token into chat or commit one to this repository.

If you already created a remote with the same name, use `git remote set-url origin https://github.com/YOUR_GITHUB_USERNAME/lumixor-optical-choreography.git` instead of `git remote add`.

For future updates:

```powershell
git add .
git commit -m "Describe the update"
git push
```

Before making the repository public or deploying it, replace the reserved `lumixor.example` origin with the real domain and review `SECURITY.md` and `DEPLOYMENT.md`.
