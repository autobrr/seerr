import { withBaseUrl } from '@app/utils/baseUrl';
import type { ImgHTMLAttributes } from 'react';

export interface ImageProps extends ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  alt: string;
  fill?: boolean;
  unoptimized?: boolean;
  priority?: boolean;
  quality?: number;
  sizes?: string;
  placeholder?: string;
  blurDataURL?: string;
}

const Image = ({ fill, className = '', alt, src, ...rest }: ImageProps) => {
  const imgProps = { ...rest };
  delete imgProps.unoptimized;
  delete imgProps.priority;
  delete imgProps.quality;
  delete imgProps.placeholder;
  delete imgProps.blurDataURL;

  const combinedClassName = fill
    ? `absolute inset-0 h-full w-full ${className}`.trim()
    : className;

  return (
    <img
      src={withBaseUrl(src)}
      alt={alt}
      className={combinedClassName}
      {...imgProps}
    />
  );
};

export default Image;
