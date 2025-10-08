output "public_ip" {
  description = "Public IP of the EC2 Instance"
  value       = aws_instance.ubuntu.public_ip
}

output "ecr_repository_url" {
  description = "URL of the ECR repository"
  value       = aws_ecr_repository.application.repository_url
}

output "alb_dns_name" {
  description = "DNS name of the application load balancer"
  value = try(
    aws_lb.application[0].dns_name,
    try(data.aws_lb.existing[0].dns_name, null)
  )
}
