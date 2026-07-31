interface PageContainerProps {
  children: React.ReactNode;
  className?: string;
  maxWidth?: "sm" | "md" | "lg" | "xl" | "full";
}

const maxWidthClasses = {
  sm: "max-w-3xl",
  md: "max-w-4xl",
  lg: "max-w-5xl",
  xl: "max-w-6xl",
  full: "max-w-full",
};

export function PageContainer({ children, className = "", maxWidth = "xl" }: PageContainerProps) {
  return (
    <div className={`mx-auto ${maxWidthClasses[maxWidth]} space-y-6 ${className}`}>
      {children}
    </div>
  );
}
