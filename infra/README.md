# Infra : CDN for `@ulyro/fingerprint`

Terraform stack that provisions :

- `s3://cdn-ulyro-com` (private, encrypted, versioned)
- A CloudFront distribution serving `https://cdn.ulyro.com/fingerprint/*` via an Origin Access Control to the S3 bucket
- ACM certificate in `us-east-1` (required for CloudFront) with DNS validation
- Route53 A + AAAA aliases pointing `cdn.ulyro.com` to the distribution
- An IAM role assumable by GitHub Actions via OIDC, scoped to the release workflow only (ref `refs/tags/v*`)

## Prerequisites

- AWS account with permission to provision S3, CloudFront, ACM, Route53, and IAM
- Route53 hosted zone for `ulyro.com` already in this AWS account (you need its zone id)
- GitHub OIDC provider already configured in IAM (`token.actions.githubusercontent.com`). If not :

  ```bash
  aws iam create-open-id-connect-provider \
    --url https://token.actions.githubusercontent.com \
    --client-id-list sts.amazonaws.com \
    --thumbprint-list 6938fd4d98bab03faadb97b34396831e3780aea1
  ```

## Apply

```bash
cd infra/terraform
terraform init
terraform apply -var="hosted_zone_id=Z0123456789ABCDEFGHIJ"
```

Outputs you will need for the GitHub repo secrets :

| Output | GitHub secret name |
|---|---|
| `cloudfront_distribution_id` | `CDN_DISTRIBUTION_ID` |
| `s3_bucket_name` | `CDN_BUCKET` |
| `deploy_role_arn` | `AWS_DEPLOY_ROLE` |

You also need :

- `NPM_TOKEN` : create at https://www.npmjs.com/settings/<your-user>/tokens (Automation type), scoped to the `@ulyro` org.

## After apply

1. Verify DNS : `dig +short cdn.ulyro.com` should resolve to a CloudFront IP.
2. Try a request : `curl -I https://cdn.ulyro.com/fingerprint/v1.js` returns `403 NoSuchKey` until the first release tag is pushed (this is expected).
3. Tag a release : `git tag v1.0.0 && git push --tags`. The release workflow uploads the bundle, the integrity manifest, and invalidates `/fingerprint/v1*`.
4. After release, the URL should serve the UMD bundle with `Cache-Control: public, max-age=31536000, immutable`.

## Cost

CloudFront PriceClass_100 (EU + US edges only) + a few KB of S3 storage. At expected V1 traffic (single-digit requests/sec), bill is < 1 EUR/month. Re-evaluate if traffic exceeds 10 GB/month transferred.

## Destroy

```bash
terraform destroy -var="hosted_zone_id=Z..."
```

The S3 bucket has versioning enabled. If `destroy` complains about non-empty bucket, empty all versions first :

```bash
aws s3api delete-objects --bucket cdn-ulyro-com --delete "$(aws s3api list-object-versions --bucket cdn-ulyro-com --query='{Objects: Versions[].{Key:Key,VersionId:VersionId}}')"
```
