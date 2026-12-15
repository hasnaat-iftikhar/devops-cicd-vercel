# 🚀 Beginner CI/CD Pipeline: GitHub Actions + Vercel

A beginner-friendly DevOps project. Every time code lands on `main` (by a merge or a direct push), **GitHub Actions** checks it and deploys it to **Vercel**. Your change goes live about a minute later.

```
feature branch ──PR──▶ main ──▶ GitHub Actions ──▶ ✅ check ──▶ 🚀 deploy to Vercel
```

## What you'll learn

- **CI (Continuous Integration):** automatically checking code on every PR and push.
- **CD (Continuous Deployment):** automatically deploying code that passed the checks.
- How a GitHub Actions YAML file works: triggers, jobs, `needs`, `if`, and secrets.
- The real team workflow: **branch → pull request → merge → live**.

## Project structure

```
devops-cicd-vercel/
├── .github/
│   └── workflows/
│       └── ci-cd.yml   # The pipeline. GitHub reads and runs this file.
├── index.html          # The page we deploy. Edit this to see changes go live.
├── check.js            # Our "test". Fails the pipeline if index.html is broken.
├── vercel.json         # Turns off Vercel's own auto-deploy so only our pipeline deploys.
├── .gitignore          # Keeps the local .vercel folder out of Git.
└── README.md           # You are here.
```

> **Why use YAML when Vercel can auto-deploy by itself?** Vercel *can* deploy on every push if you connect the repo in its dashboard. We do it by hand so you learn how CI/CD actually works. The same ideas apply to Docker, AWS, or any other host.

## You need

- A GitHub account and a Vercel account (free)
- Node.js installed (`node -v` should print a version)

---

## Step 1 — Put the project on GitHub

Create an empty repo on GitHub (no README), then:

```bash
cd devops-cicd-vercel
git init
git add .
git commit -m "first commit"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

The pipeline will run now and the **deploy** job will fail. That's expected: Vercel isn't set up yet.

## Step 2 — Create the Vercel project

```bash
npm install --global vercel
vercel login
vercel link
```

Answer the prompts: set up and link → yes, pick your account, create a new project. This creates a `.vercel/project.json` file.

Open it and copy two values:

```json
{ "orgId": "team_xxx...", "projectId": "prj_xxx..." }
```

## Step 3 — Create a Vercel token

Vercel dashboard → **Account Settings → Tokens → Create**. Copy the token (you only see it once).

## Step 4 — Add 3 secrets to GitHub

GitHub repo → **Settings → Secrets and variables → Actions → New repository secret**:

| Name | Value |
|---|---|
| `VERCEL_TOKEN` | the token from Step 3 |
| `VERCEL_ORG_ID` | `orgId` from `.vercel/project.json` |
| `VERCEL_PROJECT_ID` | `projectId` from `.vercel/project.json` |

Never paste these into code. Secrets keep them hidden.

## Step 5 — Run the pipeline

Repo → **Actions** tab → open the failed run → **Re-run all jobs**. Both jobs should go green. The deploy log ends with your live URL (`https://<project>.vercel.app`).

---

## Step 6 — The real workflow: branch → PR → merge → live

```bash
git checkout -b update-version
```

In `index.html`, change `v1` to `v2`. Then:

```bash
git add .
git commit -m "bump to v2"
git push -u origin update-version
```

1. On GitHub, open a **Pull Request** into `main`.
2. The **check** job runs on the PR (deploy is skipped; PRs don't go live).
3. Green check → click **Merge**.
4. The merge is a push to `main`, so **check + deploy** both run.
5. Refresh your Vercel URL → it says **v2**. 🎉

Pushing straight to `main` (`git push origin main`) triggers the same deploy.

## Try breaking it (to see CI protect you)

On a new branch, delete the `<title>` line from `index.html` and open a PR. The **check** job fails with a red ❌. Because deploy `needs: check`, a broken page never reaches Vercel.

## Reading the YAML in 30 seconds

```yaml
on:                      # WHEN to run
  pull_request: ...      #   on PRs into main
  push: ...              #   on pushes/merges to main

jobs:
  check:                 # job 1: CI
  deploy:
    needs: check         # wait for check, and only run if it passed
    if: github.event_name == 'push'   # skip on PRs
```

## Common problems

| Problem | Fix |
|---|---|
| `Error: No existing credentials found` | `VERCEL_TOKEN` secret is missing or misspelled |
| `Project not found` | `VERCEL_ORG_ID` / `VERCEL_PROJECT_ID` are wrong; copy again from `.vercel/project.json` |
| Two deployments per merge | Vercel's Git integration is also on; keep `vercel.json` as-is |
| Workflow doesn't run at all | The file must be at exactly `.github/workflows/ci-cd.yml` |

## Next steps (once this works)

- Add **preview deployments** for every PR (`vercel deploy --prebuilt` without `--prod`).
- Protect `main` with **branch protection** so PRs can't merge until the check passes.
- Swap `check.js` for a real tool like an HTML validator or a test framework.
