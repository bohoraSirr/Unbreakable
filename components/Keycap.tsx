import { cn } from '@/lib/utils';

interface KeycapProps {
  children: React.ReactNode;
  variant?: 'default' | 'primary' | 'on-primary';
  className?: string;
}

export function Keycap({
  children,
  variant = 'default',
  className,
}: KeycapProps) {
  return (
    <kbd
      className={cn(
        'inline-flex items-center justify-center rounded-[4px] px-1.5 py-0.5 font-mono text-[12px] font-medium leading-[16px] tracking-[0.25px] whitespace-nowrap shrink-0 select-none',
        variant === 'default' &&
          'bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant border-b-2 dark:bg-dark-surface-container-lowest dark:text-dark-on-surface dark:border-dark-outline-variant',
        variant === 'primary' &&
          'bg-light-primary text-light-on-primary border border-light-primary dark:bg-dark-primary dark:text-dark-on-primary dark:border-dark-primary',
        variant === 'on-primary' &&
          'bg-light-primary-container text-light-on-primary-container dark:bg-dark-on-primary/20 dark:text-dark-on-primary',
        className
      )}
    >
      {children}
    </kbd>
  );
}
