output "cdn_url" {
  description = "Public HTTPS URL of the CDN."
  value       = "https://${var.domain_name}"
}

output "s3_bucket_name" {
  description = "S3 bucket name (used by the release workflow)."
  value       = aws_s3_bucket.cdn.id
}

output "cloudfront_distribution_id" {
  description = "CloudFront distribution id (used to invalidate cache during release)."
  value       = aws_cloudfront_distribution.cdn.id
}

output "deploy_role_arn" {
  description = "IAM role ARN assumed by the GitHub Actions release workflow via OIDC."
  value       = aws_iam_role.github_deploy.arn
}

output "acm_certificate_arn" {
  description = "ACM certificate ARN for the CDN domain."
  value       = aws_acm_certificate.cdn.arn
}
