import { useState } from 'react';
import { Recipe } from '../types';

interface RecipeVisualProps {
  recipe: Recipe;
  className?: string;
}

function CookieIllustration({ theme }: { theme: Recipe['visual_theme'] }) {
  switch (theme) {
    case 'chocochip':
      return (
        <svg viewBox="0 0 320 240" className="w-full h-full" aria-hidden="true">
          <rect width="320" height="240" fill="#F2EAE0" />
          <circle cx="160" cy="122" r="78" fill="#E6D8C7" />
          <g transform="translate(105, 80)">
            <circle cx="38" cy="36" r="34" fill="#C48B5A" stroke="#9C6438" strokeWidth="2" />
            <circle cx="25" cy="24" r="4.5" fill="#3B2314" />
            <circle cx="48" cy="22" r="5" fill="#3B2314" />
            <circle cx="38" cy="40" r="4.5" fill="#3B2314" />
            <circle cx="22" cy="46" r="4" fill="#3B2314" />
            <circle cx="52" cy="46" r="4.5" fill="#3B2314" />
          </g>
          <g transform="translate(148, 96)">
            <circle cx="36" cy="36" r="34" fill="#B87D4B" stroke="#8C562C" strokeWidth="2" />
            <circle cx="22" cy="26" r="4.5" fill="#2E190D" />
            <circle cx="44" cy="24" r="4" fill="#2E190D" />
            <circle cx="36" cy="42" r="5" fill="#2E190D" />
            <circle cx="20" cy="44" r="3.5" fill="#2E190D" />
            <circle cx="50" cy="45" r="4" fill="#2E190D" />
          </g>
        </svg>
      );
    case 'kacang':
      return (
        <svg viewBox="0 0 320 240" className="w-full h-full" aria-hidden="true">
          <rect width="320" height="240" fill="#F4EDE3" />
          <ellipse cx="160" cy="170" rx="95" ry="22" fill="#E3D4C0" />
          <g transform="translate(88, 76)">
            <path d="M40 24 C22 4, 2 24, 20 48 L40 68 L60 48 C78 24, 58 4, 40 24 Z" fill="#D49547" stroke="#A86D24" strokeWidth="2" />
            <circle cx="40" cy="34" r="4" fill="#7D4912" />
          </g>
          <g transform="translate(152, 88)">
            <path d="M40 24 C22 4, 2 24, 20 48 L40 68 L60 48 C78 24, 58 4, 40 24 Z" fill="#DDA154" stroke="#B07428" strokeWidth="2" />
            <circle cx="40" cy="34" r="4" fill="#7D4912" />
          </g>
        </svg>
      );
    case 'semprit':
      return (
        <svg viewBox="0 0 320 240" className="w-full h-full" aria-hidden="true">
          <rect width="320" height="240" fill="#F6EFE5" />
          <circle cx="160" cy="124" r="76" fill="#E8DCCB" />
          {[
            [125, 102],
            [185, 102],
            [155, 142],
          ].map(([cx, cy], idx) => (
            <g key={idx} transform={`translate(${cx}, ${cy})`}>
              {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                <ellipse
                  key={deg}
                  cx="0"
                  cy="-16"
                  rx="8"
                  ry="14"
                  fill="#EAD09A"
                  stroke="#C9A462"
                  strokeWidth="1.2"
                  transform={`rotate(${deg})`}
                />
              ))}
              <circle cx="0" cy="0" r="6" fill="#4B2B18" />
            </g>
          ))}
        </svg>
      );
    case 'cornflakes':
    default:
      return (
        <svg viewBox="0 0 320 240" className="w-full h-full" aria-hidden="true">
          <rect width="320" height="240" fill="#F5EDE2" />
          <circle cx="160" cy="122" r="74" fill="#E7DAC7" />
          {[
            [130, 108],
            [186, 112],
            [158, 144],
          ].map(([cx, cy], idx) => (
            <g key={idx} transform={`translate(${cx}, ${cy})`}>
              <circle cx="0" cy="0" r="28" fill="#E2B25C" stroke="#BC8832" strokeWidth="1.5" />
              <polygon points="-14,-10 -4,-18 2,-6" fill="#F2C86B" stroke="#C59138" strokeWidth="1" />
              <polygon points="8,-16 20,-8 10,2" fill="#F2C86B" stroke="#C59138" strokeWidth="1" />
              <polygon points="-16,8 -4,4 -8,18" fill="#F2C86B" stroke="#C59138" strokeWidth="1" />
              <polygon points="4,8 18,12 8,22" fill="#F2C86B" stroke="#C59138" strokeWidth="1" />
            </g>
          ))}
        </svg>
      );
  }
}

export function RecipeVisual({ recipe, className = '' }: RecipeVisualProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (recipe.image && !imgFailed) {
    return (
      <div className={`relative overflow-hidden bg-[#F2EAE0] ${className}`}>
        <img
          src={recipe.image}
          alt={recipe.name}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#F2EAE0] ${className}`}>
      <CookieIllustration theme={recipe.visual_theme} />
    </div>
  );
}
