import React from 'react';
import PropTypes from 'prop-types';
import classnames from 'classnames';
import DTablePopover from '../DTablePopover';
import DTableIcon from '../DTableIcon';
import { getLocale } from '../lang';

import './index.css';

export const ROW_HEIGHT_TYPE = {
  DEFAULT: 'default',
  DOUBLE: 'double',
  TRIPLE: 'triple',
  QUADRUPLE: 'quadruple',
};

const ROW_HEIGHT_ITEMS = [
  { type: ROW_HEIGHT_TYPE.DEFAULT, icon: 'row-height-default', labelKey: 'Default' },
  { type: ROW_HEIGHT_TYPE.DOUBLE, icon: 'row-height-double', labelKey: 'Double' },
  { type: ROW_HEIGHT_TYPE.TRIPLE, icon: 'row-height-triple', labelKey: 'Triple' },
  { type: ROW_HEIGHT_TYPE.QUADRUPLE, icon: 'row-height-quadruple', labelKey: 'Quadruple' },
];

const DTableRowHeightPopover = ({
  target,
  rowHeight = ROW_HEIGHT_TYPE.DEFAULT,
  placement = 'bottom-start',
  readOnly = false,
  className = '',
  onSelectRowHeight,
  hidePopover,
}) => {
  const handleSelect = (type) => {
    if (readOnly) return;
    if (typeof onSelectRowHeight === 'function' && type !== rowHeight) {
      onSelectRowHeight(type);
    }
    if (typeof hidePopover === 'function') {
      hidePopover();
    }
  };

  const onPopoverInsideClick = (e) => {
    e.stopPropagation();
  };

  return (
    <DTablePopover
      target={target}
      placement={placement}
      popoverClassName="dtable-ui-row-height-popover"
      hideDTablePopover={hidePopover}
      hideDTablePopoverWithEsc={hidePopover}
    >
      <div
        className={classnames('dtable-ui-row-height-list', className)}
        role="group"
        aria-label={getLocale('Select_row_height')}
        onClick={onPopoverInsideClick}
      >
        <div className="dtable-dropdown-header">{getLocale('Select_row_height')}</div>
        <div className="dropdown-divider dtable-dropdown-header-divider" />
        {ROW_HEIGHT_ITEMS.map((item) => {
          const isSelected = item.type === rowHeight;
          return (
            <button
              key={item.type}
              type="button"
              aria-pressed={isSelected}
              disabled={readOnly}
              className={classnames('dtable-ui-row-height-item', { selected: isSelected })}
              onClick={() => handleSelect(item.type)}
            >
              <span className="dtable-ui-row-height-check">
                {isSelected && <DTableIcon symbol="check-mark" ariaHidden={true} />}
              </span>
              <span className="dtable-ui-row-height-icon">
                <DTableIcon symbol={item.icon} ariaHidden={true} />
              </span>
              <span className="dtable-ui-row-height-label">{getLocale(item.labelKey)}</span>
            </button>
          );
        })}
      </div>
    </DTablePopover>
  );
};

DTableRowHeightPopover.propTypes = {
  target: PropTypes.string.isRequired,
  rowHeight: PropTypes.oneOf(Object.values(ROW_HEIGHT_TYPE)),
  placement: PropTypes.string,
  readOnly: PropTypes.bool,
  className: PropTypes.string,
  onSelectRowHeight: PropTypes.func.isRequired,
  hidePopover: PropTypes.func.isRequired,
};

export default DTableRowHeightPopover;
