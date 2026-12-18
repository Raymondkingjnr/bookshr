type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "outline" | "danger" | "whatsapp";
  loading?: boolean;
};

type Variant = NonNullable<ButtonProps["variant"]>;

const variants: Record<Variant, string> = {
  primary: "bg-primary-600 text-white hover:bg-primary-700",
  secondary: "border-(length:--border-width-default) border-gray-300 bg-gray-100 text-gray-900 hover:bg-gray-300",
  outline: "border-(length:--border-width-default) border-gray-300 bg-white text-gray-900 hover:bg-cream-100",
  danger: "bg-red-600 text-white hover:bg-red-500",
  whatsapp:
    "border-(length:--border-width-default) border-whatsapp-300 bg-whatsapp-100 text-whatsapp-700 hover:bg-whatsapp-50 duration-300 transition-all",
};

// For links that should look like buttons (e.g. "List a book" navigating to a page).
export const buttonClass = (variant: Variant = "primary", className = "") =>
  `inline-flex items-center justify-center gap-2 rounded-md px-4 h-9 text-[12px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500 disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${className}`;

export function Button({ variant = "primary", loading, disabled, className = "", children, ...props }: ButtonProps) {
  return (
    <button
      type="button"
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={buttonClass(variant, className)}
      {...props}
    >
      {loading ? "Loading…" : children}
    </button>
  );
}
