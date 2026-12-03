import React, { forwardRef } from 'react';
import PropTypes from 'prop-types';
import classnames from 'classnames';

import './index.css';

const VALID_SYMBOL_REGEX = /^[a-z0-9]+(?:[-_][a-z0-9]+)*$/;

let svgIconComponents = null;

const loadSvgIconComponents = () => {
  try {
    const requireContext = require.context('../assets/icons', false, /\.svg$/);
    const iconComponents = {};
    requireContext.keys().forEach(path => {
      const iconName = path.replace(/^\.\/(.*?)\.svg$/, '$1').toLowerCase();
      iconComponents[iconName] = requireContext(path).default;
    });
    return iconComponents;
  } catch (error) {
    return {};
  }
};

export const getSvgIconComponents = () => {
  if (!svgIconComponents) {
    svgIconComponents = loadSvgIconComponents();
  }
  return svgIconComponents;
};

export const getBuiltInSvgIcon = (symbol) => {
  if (typeof symbol !== 'string' || !VALID_SYMBOL_REGEX.test(symbol)) return null;
  const iconComponents = getSvgIconComponents();
  return iconComponents[symbol] || null;
};

const SvgIcon = forwardRef(({
  className = '',
  symbol,
  color,
  style,
  size,
  ariaHidden = true,
  focusable = false,
  getSvg,
  ...props
}, ref) => {
  if (typeof symbol !== 'string' || !symbol) return null;

  let IconComponent = null;
  if (typeof getSvg === 'function') {
    IconComponent = getSvg(symbol) || null;
  }
  if (!IconComponent) {
    IconComponent = getBuiltInSvgIcon(symbol);
  }
  if (!IconComponent) return null;

  const iconStyle = {
    ...style,
    ...(size != null ? { fontSize: size } : {}),
    ...(color ? { color } : {}),
  };

  return (
    <IconComponent
      ref={ref}
      className={classnames('multicolor-icon', className, `multicolor-icon-${symbol}`)}
      style={iconStyle}
      aria-hidden={ariaHidden}
      focusable={focusable === false ? 'false' : focusable}
      {...props}
    />
  );
});

SvgIcon.displayName = 'SvgIcon';
SvgIcon.propTypes = {
  symbol: PropTypes.string.isRequired,
  color: PropTypes.string,
  style: PropTypes.object,
  size: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  className: PropTypes.string,
  ariaHidden: PropTypes.bool,
  focusable: PropTypes.oneOfType([PropTypes.bool, PropTypes.string]),
  getSvg: PropTypes.func,
};

export default SvgIcon;
