# PeopleArc HR

PeopleArc brings recruitment, employee records, time, leave, claims, performance and payroll into one workspace per organization. The app includes a private sample workspace with fictional data.

## Run locally

Use Node.js 24 and npm. From the root of the repository run these commands in a POSIX shell.

```sh
npm ci
npm test
npm run build
for migration in drizzle/*.sql; do
  node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file "$migration"
done
npm run dev
```

Run the migration loop only on an empty local database. For existing databases, apply only pending migrations. Open the URL printed by the dev command. Choose **Sample data** and then **Create organization** for a new workspace.

## Project guide

- [Product and workflow guide](PRODUCT.md)
- [Development and hosting](DEVELOPMENT.md)
- The app uses React, Vinext, Cloudflare Workers, D1 and R2. A deployment needs authenticated identity headers from a trusted gateway. Development login is for local use only.
- No automatic tax filing or bank transfers are included. Review the rollout checklist in the product guide before introducing employee data.
