import React from 'react';
import PropTypes from 'prop-types';
import DTableIcon from '../DTableIcon';

import './index.css';

function DTableCommonAddTool({ callBack, footerName, className, addIconClassName, hideIcon, style }) {
  return (
    <div className={`dtable-ui add-item-btn ${className ? className : ''}`} style={style} onClick={(e) => callBack(e)}>
      {!hideIcon && <DTableIcon symbol="plus-sign" className={addIconClassName || ''} />}
      <span className="add-new-option text-truncate">{footerName}</span>
    </div>
  );
}

DTableCommonAddTool.propTypes = {
  className: PropTypes.string,
  style: PropTypes.object,
  addIconClassName: PropTypes.string,
  footerName: PropTypes.oneOfType([PropTypes.string, PropTypes.node]),
  callBack: PropTypes.func.isRequired,
  hideIcon: PropTypes.bool,
};

export default DTableCommonAddTool;
