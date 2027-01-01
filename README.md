# Physiotherapie Helter website

Static pages at https://helter.orqista.de, served from S3 through CloudFront in the AWS account `helter`. The site blocks crawlers until the practice has approved it.

- Edit `src/`, never the HTML files in the root. `npm run build` rewrites them.
- Text used in more than one place lives in `src/content/`.
- `bin/check` fails when the HTML and `src/` differ, on invalid HTML, broken local links or type errors.
- `css/`, `fonts/`, `images/` and `js/` are served as they are.
- `bin/deploy` publishes `master` and compares the live site with it.
- `terraform/` holds bucket, certificate and distribution; the repository `aws-infrastructure` holds the zone.
