import Link from 'next/link';
import { AgoreIcon, AgoreMark } from '@/components/agore/agore-mark';
import { cn } from '@/lib/utils';

export { AgoreIcon, AgoreMark };

export function AgoreLogo({
  brandName = 'AGORE',
  brandProduct,
  brandProductClassName: _brandProductClassName,
  className,
  markClassName,
  wordClassName: _wordClassName,
  href = '/',
}: {
  brandName?: string;
  brandProduct?: string;
  brandProductClassName?: string;
  className?: string;
  markClassName?: string;
  wordClassName?: string;
  href?: string | null;
}) {
  const heightClass = markClassName?.startsWith('size-') ? markClassName.replace('size-', 'h-') : (markClassName ?? 'h-8');
  const product = brandProduct?.toLowerCase();
  const suffix = product ? `-${product}` : '';
  const alt = `${brandName}${brandProduct ? ` ${brandProduct}` : ''}`;
  const inner = (
    <span className={cn('inline-flex items-center', className)}>
      <img className={cn('block w-auto dark:hidden', heightClass)} src={`/brand/agore${suffix}-lockup.svg`} alt={alt} />
      <img className={cn('hidden w-auto dark:block', heightClass)} src={`/brand/agore${suffix}-lockup-dark.svg`} alt={alt} />
    </span>
  );

  if (href === null) return inner;

  return (
    <Link
      href={href}
      aria-label="Agore home"
      className="rounded-md transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
    >
      {inner}
    </Link>
  );
}
