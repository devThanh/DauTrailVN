export function MessengerIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M12 2C6.477 2 2 6.145 2 11.258c0 2.913 1.454 5.512 3.726 7.21V22l3.405-1.869c.909.252 1.871.387 2.869.387 5.523 0 10-4.145 10-9.26C22 6.145 17.523 2 12 2zm.993 12.467l-2.548-2.717-4.97 2.717 5.467-5.804 2.61 2.717 4.908-2.717-5.467 5.804z" />
    </svg>
  );
}
