# General settings
variable "region" {
  description = "AWS region to deploy resources"
  default     = "us-east-1"
}

variable "ecr_repository_name" {
  description = "Name of the ECR repository for application images"
  type        = string
  default     = "new-arsenal"
}

variable "ec2_tags" {
  description = "Tags for the Arsenal EC2 Instance"
  type        = map(string)
  default = {
    Name        = "nymbl-dev-arsenal"
    Environment = "Development"
    Owner       = "Nymbl"
    Account     = "Nymbl"
  }
}

# Networking
variable "vpc_id" {
  description = "The ID of the VPC where resources will be created"
  default     = "vpc-0ab063479f29e9a2b"
}

variable "subnet_id" {
  description = "Public subnet ID"
  default     = "subnet-0b02f36849a6b583c"
}

variable "alb_subnet_ids" {
  description = "List of public subnet IDs in different AZs for the application load balancer"
  type        = list(string)
  default     = ["subnet-0b02f36849a6b583c", "subnet-05c86cf078e76e90c"]
}

variable "alb_ingress_cidr_blocks" {
  description = "CIDR blocks allowed to reach the ALB"
  type        = list(string)
  default     = ["0.0.0.0/0"]
}

variable "application_port" {
  description = "Application port exposed on the EC2 instance"
  type        = number
  default     = 3000
}

# EC2 instance
variable "instance_type" {
  description = "EC2 instance type"
  default     = "t3.small"
}

variable "key_name" {
  description = "For SSH. Can be replaced."
  default     = "jp_m1mamba"
}

# Database access
variable "db_instance_identifier" {
  description = "Identifier of the existing RDS instance that the EC2 instance should reach"
  type        = string
  default     = "fs-arsenal"
}

variable "db_port" {
  description = "Port exposed by the target RDS instance"
  type        = number
  default     = 5432
}

# Load balancer
variable "alb_certificate_arn" {
  description = "ARN of the ACM certificate for the ALB HTTPS listener"
  type        = string
}

variable "load_balancer_arn" {
  description = "Optional ARN of an existing load balancer to reuse instead of creating a new one"
  type        = string
}

variable "load_balancer_security_group_ids" {
  description = "Security group IDs attached to the provided load balancer when bring-your-own mode is enabled"
  type        = list(string)
  default     = []
}
