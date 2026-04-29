import React from 'react';
import '../../../styles/components/skeleton.css';

/**
 * @typedef {Object} SkeletonProps
 * @property {string | number} [width]
 * @property {string | number} [height]
 * @property {'rect' | 'circle'} [variant='rect']
 * @property {string} [className]
 */

const Skeleton = ({ width, height, variant = 'rect', className = '', ...props }) => {
  const style = {
    width: typeof width === 'number' ? `${width}px` : width,
    height: typeof height === 'number' ? `${height}px` : height,
  };

  const skeletonClasses = [
    'skeleton',
    variant === 'circle' ? 'skeleton--circle' : '',
    className
  ].filter(Boolean).join(' ');

  return (
    <div 
      className={skeletonClasses} 
      style={style} 
      aria-hidden="true"
      {...props}
    />
  );
};

export default Skeleton;
