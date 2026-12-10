import React, { useEffect, useState } from 'react';
import { polishPhotoToDataUrl, type PolishOptions } from '../utils/polishPhoto';

interface PolishedImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  polish?: PolishOptions | false;
}

export const PolishedImage: React.FC<PolishedImageProps> = ({
  src,
  polish = { preset: 'bistro' },
  alt,
  className = '',
  ...rest
}) => {
  const [resolvedSrc, setResolvedSrc] = useState<string>(src);

  useEffect(() => {
    let cancelled = false;
    setResolvedSrc(src);

    if (!polish || polish.preset === 'original') {
      return;
    }

    polishPhotoToDataUrl(src, polish)
      .then((url) => {
        if (!cancelled) {
          setResolvedSrc(url);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setResolvedSrc(src);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [src, polish]);

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      className={className}
      {...rest}
    />
  );
};
