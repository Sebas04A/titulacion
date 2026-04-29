import React, { useState } from 'react';
import { User } from 'lucide-react';
import '../../../styles/components/avatar.css';

/**
 * @typedef {Object} AvatarProps
 * @property {string} [src]
 * @property {string} [alt]
 * @property {string} [name]
 * @property {'sm' | 'md' | 'lg'} [size='md']
 */

const Avatar = ({ src, alt, name, size = 'md', className = '', ...props }) => {
  const [imgError, setImgError] = useState(false);

  const getInitials = (nameStr) => {
    if (!nameStr) return '';
    const parts = nameStr.trim().split(' ');
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`;
    }
    return parts[0].substring(0, 2);
  };

  const showImage = src && !imgError;
  const showInitials = !showImage && name;

  return (
    <div className={`avatar avatar--${size} ${className}`} {...props}>
      {showImage ? (
        <img 
          src={src} 
          alt={alt || name || 'Avatar'} 
          className="avatar__image"
          onError={() => setImgError(true)}
        />
      ) : showInitials ? (
        <span className="avatar__initials" aria-hidden="true">
          {getInitials(name)}
        </span>
      ) : (
        <User size={size === 'sm' ? 16 : size === 'md' ? 24 : 40} aria-hidden="true" />
      )}
      
      {/* SR-only para accesibilidad si no hay imagen con alt */}
      {(!showImage && name) && (
        <span className="sr-only">{name}</span>
      )}
    </div>
  );
};

export default Avatar;
