import * as React from 'react';

export function AgoreMark({ className, ...props }: React.ComponentProps<'img'>) {
  return <img src="/brand/agore-symbol.svg" alt="Agore" className={['shrink-0', className].filter(Boolean).join(' ')} {...props} />;
}

export function AgoreIcon({ className, ...props }: React.ComponentProps<'img'>) {
  return <img src="/app-icon.svg" alt="Agore" className={['shrink-0', className].filter(Boolean).join(' ')} {...props} />;
}
