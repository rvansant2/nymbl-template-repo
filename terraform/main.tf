provider "aws" {
  region = var.region
}

# Use existing key pair
data "aws_key_pair" "mykey" {
  key_name = var.key_name
}

# Get the latest Ubuntu 22.04 LTS (Jammy) AMI from Canonical
data "aws_ami" "ubuntu_2204" {
  most_recent = true
  owners      = ["099720109477"] # Canonical

  filter {
    name   = "name"
    values = ["ubuntu/images/hvm-ssd/ubuntu-jammy-22.04-amd64-server-*"]
  }

  filter {
    name   = "virtualization-type"
    values = ["hvm"]
  }
}

data "aws_db_instance" "target" {
  db_instance_identifier = var.db_instance_identifier
}

data "aws_lb" "existing" {
  count = var.load_balancer_arn == null ? 0 : 1
  arn   = var.load_balancer_arn
}

locals {
  rds_security_group_ids = data.aws_db_instance.target.vpc_security_groups
  create_load_balancer   = var.load_balancer_arn == null
  alb_security_group_ids = local.create_load_balancer ? aws_security_group.alb[*].id : (
    length(var.load_balancer_security_group_ids) > 0 ? var.load_balancer_security_group_ids : data.aws_lb.existing[0].security_groups
  )
  active_load_balancer_arn = coalesce(try(aws_lb.application[0].arn, null), var.load_balancer_arn)
}

resource "aws_ecr_repository" "application" {
  name = var.ecr_repository_name

  image_scanning_configuration {
    scan_on_push = true
  }
}

data "aws_iam_policy_document" "ec2_assume_role" {
  statement {
    actions = ["sts:AssumeRole"]

    principals {
      type        = "Service"
      identifiers = ["ec2.amazonaws.com"]
    }
  }
}

resource "aws_iam_role" "ec2_ecr_pull" {
  name_prefix        = "${var.ecr_repository_name}-ec2-role-"
  assume_role_policy = data.aws_iam_policy_document.ec2_assume_role.json
}

resource "aws_iam_role_policy_attachment" "ec2_ecr_readonly" {
  role       = aws_iam_role.ec2_ecr_pull.name
  policy_arn = "arn:aws:iam::aws:policy/AmazonEC2ContainerRegistryReadOnly"
}

resource "aws_iam_instance_profile" "ec2_ecr_profile" {
  name_prefix = "${var.ecr_repository_name}-ec2-profile-"
  role        = aws_iam_role.ec2_ecr_pull.name
}

# Security group allowing SSH from the Nymbl VPN
resource "aws_security_group" "ssh_nymbl_vpn" {
  name        = "allow_ssh"
  description = "Allow SSH inbound"
  vpc_id      = var.vpc_id

  ingress {
    from_port   = 22
    to_port     = 22
    protocol    = "tcp"
    cidr_blocks = ["44.214.39.32/32"] # restricted to nymbl vpn
  }

  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }
}

# Security group for the public-facing ALB
resource "aws_security_group" "alb" {
  count       = local.create_load_balancer ? 1 : 0
  name        = "allow_http_alb"
  description = "Allow HTTP inbound to the ALB"
  vpc_id      = var.vpc_id

  ingress {
    description = "HTTP from the internet"
    from_port   = 80
    to_port     = 80
    protocol    = "tcp"
    cidr_blocks = var.alb_ingress_cidr_blocks
  }

  ingress {
    description = "HTTPS from the internet"
    from_port   = 443
    to_port     = 443
    protocol    = "tcp"
    cidr_blocks = var.alb_ingress_cidr_blocks
  }

  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }
}

# Security group that allows the ALB to reach the application port on the EC2 instance
resource "aws_security_group" "app_server" {
  name        = "allow_app_from_alb"
  description = "Allow ALB to reach application port"
  vpc_id      = var.vpc_id

  ingress {
    description     = "Application traffic from ALB"
    from_port       = var.application_port
    to_port         = var.application_port
    protocol        = "tcp"
    security_groups = local.alb_security_group_ids
  }

  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }
}

# Ubuntu t3.small instance
resource "aws_instance" "ubuntu" {
  ami                         = data.aws_ami.ubuntu_2204.id
  instance_type               = var.instance_type
  key_name                    = data.aws_key_pair.mykey.key_name
  subnet_id                   = var.subnet_id
  vpc_security_group_ids      = [aws_security_group.ssh_nymbl_vpn.id, aws_security_group.app_server.id]
  associate_public_ip_address = true
  iam_instance_profile        = aws_iam_instance_profile.ec2_ecr_profile.name
  tags                        = var.ec2_tags

  # Install Docker
  user_data = <<-EOF
              #!/bin/bash
              apt update -y
              apt install -y docker.io awscli
              systemctl start docker
              systemctl enable docker
              usermod -aG docker ubuntu

              # Authenticate Docker to pull from the provisioned ECR repository
              aws ecr get-login-password --region ${var.region} | \
                docker login --username AWS --password-stdin ${aws_ecr_repository.application.repository_url}
              EOF
}

resource "aws_lb" "application" {
  count              = local.create_load_balancer ? 1 : 0
  name               = "${var.ecr_repository_name}-alb"
  load_balancer_type = "application"
  internal           = false
  security_groups    = local.alb_security_group_ids
  subnets            = var.alb_subnet_ids

  tags = merge(
    var.ec2_tags,
    {
      Name = "${var.ecr_repository_name}-alb"
    }
  )
}

resource "aws_lb_target_group" "application" {
  name        = "${var.ecr_repository_name}-tg"
  port        = var.application_port
  protocol    = "HTTP"
  target_type = "instance"
  vpc_id      = var.vpc_id

  health_check {
    protocol = "HTTP"
    path     = "/health"
  }
}

resource "aws_lb_listener" "http" {
  count             = local.create_load_balancer ? 1 : 0
  load_balancer_arn = local.active_load_balancer_arn
  port              = 80
  protocol          = "HTTP"

  default_action {
    type             = "forward"
    target_group_arn = aws_lb_target_group.application.arn
  }
}

resource "aws_lb_listener" "https" {
  count             = local.create_load_balancer ? 1 : 0
  load_balancer_arn = local.active_load_balancer_arn
  port              = 443
  protocol          = "HTTPS"
  ssl_policy        = "ELBSecurityPolicy-2016-08"
  certificate_arn   = var.alb_certificate_arn

  default_action {
    type             = "forward"
    target_group_arn = aws_lb_target_group.application.arn
  }
}

resource "aws_lb_target_group_attachment" "instance" {
  target_group_arn = aws_lb_target_group.application.arn
  target_id        = aws_instance.ubuntu.id
  port             = var.application_port
}

resource "aws_security_group_rule" "allow_ec2_to_rds" {
  for_each = toset(local.rds_security_group_ids)

  description              = "Allow EC2 instances to reach the RDS instance over the database port"
  type                     = "ingress"
  from_port                = var.db_port
  to_port                  = var.db_port
  protocol                 = "tcp"
  security_group_id        = each.value
  source_security_group_id = aws_security_group.ssh_nymbl_vpn.id
}
