import React, { forwardRef } from 'react';
import PropTypes from 'prop-types';
import classnames from 'classnames';
import SvgIcon from './svg-icon';

import './index.css';

const DTableIcon = forwardRef(({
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

  if (symbol.includes('dtable-icon')) {
    const iconStyle = {
      ...style,
      ...(size != null ? { fontSize: size } : {}),
      ...(color ? { color } : {}),
    };
    return (
      <i
        ref={ref}
        className={classnames(symbol, className, { 'dtable-font': !symbol.includes('dtable-font') })}
        style={iconStyle}
        aria-hidden={ariaHidden}
        {...props}
      />
    );
  }

  return (
    <SvgIcon
      ref={ref}
      symbol={symbol}
      color={color}
      style={style}
      size={size}
      className={className}
      ariaHidden={ariaHidden}
      focusable={focusable}
      getSvg={getSvg}
      {...props}
    />
  );
});

DTableIcon.displayName = 'DTableIcon';
DTableIcon.propTypes = {
  symbol: PropTypes.string,
  color: PropTypes.string,
  style: PropTypes.object,
  size: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  className: PropTypes.string,
  ariaHidden: PropTypes.bool,
  focusable: PropTypes.oneOfType([PropTypes.bool, PropTypes.string]),
  getSvg: PropTypes.func,
};

export default DTableIcon;
