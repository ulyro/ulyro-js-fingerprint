variable "domain_name" {
  description = "Public hostname serving the CDN."
  type        = string
  default     = "cdn.ulyro.com"
}

variable "bucket_name" {
  description = "S3 bucket holding the static CDN payload."
  type        = string
  default     = "cdn-ulyro-com"
}

variable "hosted_zone_id" {
  description = "Route53 hosted zone id for the parent domain (ulyro.com)."
  type        = string
}

variable "github_oidc_repo" {
  description = "GitHub repository (owner/name) allowed to assume the deploy role."
  type        = string
  default     = "ulyro/ulyro-js-fingerprint"
}

locals {
  common_tags = {
    Project   = "ulyro-js-fingerprint"
    ManagedBy = "terraform"
    Component = "cdn"
  }
}
