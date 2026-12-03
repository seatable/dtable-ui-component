import React, { forwardRef } from 'react';
import PropTypes from 'prop-types';
import classnames from 'classnames';
import { CellType, getColumnDisplayType, TEXT_DISPLAY_TYPE_MAP } from 'dtable-utils';
import DTableIcon from '../DTableIcon';

const COLUMN_ICON_SYMBOLS = {
  [CellType.DEFAULT]: 'text',
  [CellType.TEXT]: 'text',
  [CellType.STRING]: 'text',
  [CellType.LONG_TEXT]: 'long-text',
  [CellType.NUMBER]: 'number',
  [CellType.COLLABORATOR]: 'group',
  [CellType.DATE]: 'date',
  [CellType.DURATION]: 'duration',
  [CellType.SINGLE_SELECT]: 'single-select',
  [CellType.MULTIPLE_SELECT]: 'multiple-select',
  [CellType.IMAGE]: 'image',
  [CellType.FILE]: 'file',
  [CellType.EMAIL]: 'email',
  [CellType.URL]: 'url',
  [CellType.CHECKBOX]: 'checkbox',
  [CellType.RATE]: 'starred',
  [CellType.FORMULA]: 'formula',
  [CellType.LINK_FORMULA]: 'link-formula',
  [CellType.GEOLOCATION]: 'geolocation',
  [CellType.LINK]: 'link-to-other-records',
  [CellType.CREATOR]: 'user',
  [CellType.LAST_MODIFIER]: 'user',
  [CellType.CTIME]: 'date-time',
  [CellType.MTIME]: 'date-time',
  [CellType.AUTO_NUMBER]: 'auto-number',
  [CellType.BUTTON]: 'button',
  [CellType.DIGITAL_SIGN]: 'digital-signature',
  [CellType.DEPARTMENT_SINGLE_SELECT]: 'department-single-select',
};

const DTableColumnIcon = forwardRef(({
  column, color, className, style, size, ariaHidden = false, isSyncColumn = false, getSvg, ...props
}, ref) => {
  const columnType = column?.type;
  if (!columnType) return null;
  const columnDisplayType = getColumnDisplayType(column);
  const isPhone = columnType === CellType.TEXT && columnDisplayType === TEXT_DISPLAY_TYPE_MAP.PHONE;
  const baseSymbol = isPhone ? 'phone-number' : COLUMN_ICON_SYMBOLS[columnType];
  if (typeof baseSymbol !== 'string') return null;

  const symbol = `column-${baseSymbol}${isSyncColumn ? '-sync' : ''}`;

  return (
    <DTableIcon
      ref={ref}
      className={classnames({ 'dtable-column-icon': !isSyncColumn }, className)}
      symbol={symbol}
      color={color}
      style={style}
      size={size}
      ariaHidden={ariaHidden}
      focusable={false}
      getSvg={getSvg}
      {...props}
    />
  );
});

DTableColumnIcon.displayName = 'DTableColumnIcon';
DTableColumnIcon.propTypes = {
  column: PropTypes.object,
  color: PropTypes.string,
  className: PropTypes.string,
  style: PropTypes.object,
  size: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  ariaHidden: PropTypes.bool,
  isSyncColumn: PropTypes.bool,
  getSvg: PropTypes.func,
};

export default DTableColumnIcon;
