import type { ComponentPropsWithoutRef } from 'react';

export default function Icon({ name, className = '', ...rest }: { name: string } & ComponentPropsWithoutRef<'svg'>) {
  return (
    <svg className={className ? `i ${className}` : 'i'} aria-hidden="true" {...rest}>
      <use href={`#i-${name}`} />
    </svg>
  );
}
