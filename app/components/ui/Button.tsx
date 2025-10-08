import { Link } from "react-router";
import styles from "./Button.module.css";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "link" | "danger" | "success";
  size?: "sm" | "md" | "lg";
  fullWidth?: boolean;
  icon?: string;
  href?: string;
  disabled?: boolean;
  viewTransition?: boolean;
}

const Button = ({
  variant = "primary",
  size = "md",
  fullWidth = false,
  icon,
  href,
  children,
  className = "",
  disabled = false,
  viewTransition = false,
  ...props
}: ButtonProps) => {
  const classes = [
    styles.base,
    styles[variant],
    styles[size],
    fullWidth && styles.fullWidth,
    disabled && styles.disabled,
    className,
  ]
    .filter(Boolean)
    .join(" ");

  // If href is provided, render as Link
  if (href) {
    return (
      <Link to={href} className={classes} viewTransition>
        {icon && <span className={styles.icon}>{icon}</span>}
        {children}
      </Link>
    );
  }

  // Otherwise render as button
  return (
    <button className={classes} disabled={disabled} {...props}>
      {icon && <span className={styles.icon}>{icon}</span>}
      {children}
    </button>
  );
};

export default Button;
