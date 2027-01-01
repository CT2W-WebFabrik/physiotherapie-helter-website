terraform {
  required_version = ">= 1.10"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.37"
    }
  }

  backend "s3" {
    bucket       = "tf-states-helter"
    key          = "website/terraform.tfstate"
    region       = "eu-central-1"
    encrypt      = true
    use_lockfile = true
  }
}

locals {
  tags = {
    "ct2w:ManagedBy"   = "Terraform"
    "ct2w:Environment" = "helter"
    "ct2w:GitRepo"     = "https://github.com/CT2W-WebFabrik/physiotherapie-helter-website"
    "ct2w:Owner"       = "helter"
    "ct2w:CostCenter"  = "helter"
  }
}

provider "aws" {
  region = "eu-central-1"
  default_tags {
    tags = local.tags
  }
}

# CloudFront takes certificates from us-east-1 only.
provider "aws" {
  alias  = "us_east_1"
  region = "us-east-1"
  default_tags {
    tags = local.tags
  }
}
