# React + Vite
⠀⠀⠀⠀⠀
This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

## Deploy to Vercel

Every push to `main` runs the GitHub Actions workflow in `.github/workflows/deploy-vercel.yml`. It builds the app and deploys the production version to Vercel.

Add these repository secrets in **Settings → Secrets and variables → Actions**:

- `VERCEL_TOKEN`: a Vercel access token.
- `VERCEL_ORG_ID`: the Vercel team or account ID.
- `VERCEL_PROJECT_ID`: the ID of the Vercel project.

Find the project and organization IDs in the Vercel project's settings, or generate them with `vercel link` locally. If the Vercel Git integration is also enabled for this repository, turn off its automatic production deployments to avoid duplicate deployments.

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.


