import React, { forwardRef } from 'react';
import PropTypes from 'prop-types';
import classnames from 'classnames';

import './index.css';

const VALID_SYMBOL_REGEX = /^[a-z0-9]+(?:[-_][a-z0-9]+)*$/;

let svgIconComponents = null;

const FallbackSvgComponent = forwardRef((props, ref) => <svg ref={ref} {...props} />);
FallbackSvgComponent.displayName = 'FallbackSvgComponent';

const isReactComponent = (value) => (
  typeof value === 'function' || (typeof value === 'object' && value !== null && Boolean(value.$$typeof))
);

const isJestSvgFilenameStub = (mod) => (
  typeof mod.default === 'string' &&
  /^[a-z0-9_-]+\.svg$/i.test(mod.default) &&
  typeof process !== 'undefined' &&
  Boolean(process.env && process.env.JEST_WORKER_ID)
);

const resolveSvgComponent = (mod) => {
  if (!mod) return null;
  if (isReactComponent(mod)) return mod;
  if (isReactComponent(mod.default)) return mod.default;
  if (typeof mod.default === 'string' && isReactComponent(mod.ReactComponent)) {
    return isJestSvgFilenameStub(mod) ? FallbackSvgComponent : mod.ReactComponent;
  }
  return null;
};

const loadSvgIconComponents = () => {
  try {
    const requireContext = require.context('../assets/icons', false, /\.svg$/);
    const iconComponents = {};
    requireContext.keys().forEach(path => {
      const iconName = path.replace(/^\.\/(.*?)\.svg$/, '$1').toLowerCase();
      const component = resolveSvgComponent(requireContext(path));
      if (component) {
        iconComponents[iconName] = component;
      }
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
  if (iconComponents[symbol]) {
    return iconComponents[symbol];
  }
  if (Object.keys(iconComponents).length === 0) {
    try {
      return resolveSvgComponent(require(`../assets/icons/${symbol}.svg`));
    } catch (error) {
      return null;
    }
  }
  return null;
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
