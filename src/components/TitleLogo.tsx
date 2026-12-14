export type TitleLogoVariant = 'curtain' | 'neon_title';

interface VariantPalette {
  shadow: string;
  plateFill: string;
  plateStroke: string;
  plateText: string;
  textFill: string;
  textStroke: string;
  accentBar: string;
}

const VARIANT_PALETTES: Record<TitleLogoVariant, VariantPalette> = {
  curtain: {
    shadow: '#e11d48',
    plateFill: '#d9f99d',
    plateStroke: '#0d0d10',
    plateText: '#0d0d10',
    textFill: '#fffdf8',
    textStroke: '#0d0d10',
    accentBar: '#d9f99d',
  },
  neon_title: {
    shadow: '#0d0d10',
    plateFill: '#d9f99d',
    plateStroke: '#0d0d10',
    plateText: '#0d0d10',
    textFill: '#fffdf8',
    textStroke: '#0d0d10',
    accentBar: '#d9f99d',
  },
};

/**
 * Razor-sharp vector streetwear wordmark rendered natively as SVG so it scales
 * cleanly at any DPI or viewport width without CSS transform/filter raster blur.
 */
export function TitleLogo({
  variant = 'neon_title',
  size = 'title',
  className = '',
}: {
  variant?: TitleLogoVariant;
  size?: 'curtain' | 'title';
  className?: string;
}) {
  const p = VARIANT_PALETTES[variant];
  const widthClass = size === 'curtain' ? 'w-full max-w-[680px]' : 'w-full max-w-[540px]';
  const textStyle = {
    fontFamily: "'Archivo', 'Impact', sans-serif",
    fontWeight: 900,
    fontStyle: 'italic' as const,
    letterSpacing: '-0.04em',
  };

  return (
    <div
      role="img"
      aria-label="Girls Can't Play!"
      className={`select-none ${widthClass} ${className}`}
    >
      <svg
        viewBox="0 0 660 112"
        className="w-full h-auto block overflow-visible"
        shapeRendering="geometricPrecision"
        textRendering="geometricPrecision"
      >
        {/* Single crisp vector offset shadow (zero filter blur, zero double shadow) */}
        <g transform="translate(5, 5)">
          <text
            x="212"
            y="72"
            textAnchor="end"
            fontSize="66"
            fill={p.shadow}
            stroke={p.shadow}
            strokeWidth="8"
            strokeLinejoin="round"
            style={{ ...textStyle, paintOrder: 'stroke fill' }}
          >
            GIRLS
          </text>
          <polygon
            points="234,12 454,12 440,86 220,86"
            fill={p.shadow}
            stroke={p.shadow}
            strokeWidth="3"
            strokeLinejoin="miter"
          />
          <text
            x="458"
            y="72"
            textAnchor="start"
            fontSize="66"
            fill={p.shadow}
            stroke={p.shadow}
            strokeWidth="8"
            strokeLinejoin="round"
            style={{ ...textStyle, paintOrder: 'stroke fill' }}
          >
            PLAY!
          </text>
        </g>

        {/* Crisp foreground layer with outer stroke (paint-order: stroke fill) */}
        <g>
          <text
            x="212"
            y="72"
            textAnchor="end"
            fontSize="66"
            fill={p.textFill}
            stroke={p.textStroke}
            strokeWidth="8"
            strokeLinejoin="round"
            style={{ ...textStyle, paintOrder: 'stroke fill' }}
          >
            GIRLS
          </text>

          <polygon
            points="234,12 454,12 440,86 220,86"
            fill={p.plateFill}
            stroke={p.plateStroke}
            strokeWidth="3"
            strokeLinejoin="miter"
          />
          <text
            x="337"
            y="72"
            textAnchor="middle"
            fontSize="64"
            fill={p.plateText}
            style={textStyle}
          >
            CAN&apos;T
          </text>

          <text
            x="458"
            y="72"
            textAnchor="start"
            fontSize="66"
            fill={p.textFill}
            stroke={p.textStroke}
            strokeWidth="8"
            strokeLinejoin="round"
            style={{ ...textStyle, paintOrder: 'stroke fill' }}
          >
            PLAY!
          </text>
        </g>

        {/* Crisp geometric underline accent */}
        <polygon points="24,99 640,99 636,105 20,105" fill={p.shadow} opacity="0.9" />
        <polygon points="22,96 638,96 634,102 18,102" fill={p.accentBar} />
      </svg>
    </div>
  );
}
