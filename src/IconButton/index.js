import React, { forwardRef } from 'react';
import PropTypes from 'prop-types';
import classnames from 'classnames';
import DTableIcon from '../DTableIcon';
import { getBuiltInSvgIcon } from '../DTableIcon/svg-icon';

import './index.css';

const LEGACY_ICON_SYMBOL_MAP = {
  x: 'close',
  close: 'close',
  'modal-close': 'close',
  'full-screen': 'full-screen-dialog',
  'full-screen-dialog': 'full-screen-dialog',
  'open-com': 'unfold',
  unfold: 'unfold',
  'retract-com': 'fold',
  fold: 'fold',
  url: 'link',
  link: 'link',
  'more-level': 'more',
  more: 'more',
  'set-up': 'set-up',
  'app-settings': 'set-up',
  'add-table': 'plus-sign',
  rename: 'rename',
};

const IconButton = forwardRef(({ disabled, className, icon, children, ...otherProperties }, ref) => {
  const mappedSymbol = icon ? (LEGACY_ICON_SYMBOL_MAP[icon] || (getBuiltInSvgIcon(icon) ? icon : null)) : null;
  let iconElement = null;
  if (mappedSymbol) {
    iconElement = <DTableIcon symbol={mappedSymbol} className="seatable-icon" ariaHidden focusable={false} />;
  } else if (icon) {
    iconElement = <i className={classnames('seatable-icon dtable-font', `dtable-icon-${icon}`)} aria-hidden="true" />;
  }

  return (
    <div
      ref={ref}
      className={classnames('seatable-icon-btn icon-button', className, { 'disabled': disabled })}
      {...otherProperties}
    >
      {iconElement}
      {children}
    </div>
  );
});

IconButton.displayName = 'IconButton';
IconButton.propTypes = {
  disabled: PropTypes.bool,
  className: PropTypes.string,
  icon: PropTypes.string,
  children: PropTypes.any,
};

export default IconButton;
