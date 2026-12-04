import React from 'react';
import PropTypes from 'prop-types';
import DTableIcon from '../DTableIcon';

import './dtable-select-label.css';

function DTableSelectLabel({ classname = '', name = '', isSelect = false }) {
  return (
    <div className={`${classname} w-100 d-flex justify-content-between`}>
      <span>{name}</span>
      {isSelect &&
        <div className='dtable-select-check-icon'>
          <DTableIcon symbol="check-mark" />
        </div>
      }
    </div>
  );
}

DTableSelectLabel.propTypes = {
  classname: PropTypes.string,
  name: PropTypes.string,
  isSelect: PropTypes.bool,
};

export default DTableSelectLabel;
