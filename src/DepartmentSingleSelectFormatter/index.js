import React from 'react';
import classnames from 'classnames';
import PropTypes from 'prop-types';
import DTableIcon from '../DTableIcon';
import { getLocale } from '../lang';

import './index.css';

const propTypes = {
  tip: PropTypes.string,
  containerClassName: PropTypes.string,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  departments: PropTypes.array,
};

function DepartmentSingleSelectFormatter(props) {
  const { value, departments, containerClassName, tip } = props;
  if (!value || !Array.isArray(departments)) return null;
  const deletedTip = tip || getLocale('Deleted_department');
  const department = departments.find(department => department.id === value);
  const name = department ? department.name : deletedTip;
  return (
    <div
      title={name}
      className={classnames('dtable-ui cell-formatter-container department-single-select-formatter text-truncate', containerClassName)}
    >
      <div className="department-avatar-container d-flex align-items-center justify-content-center">
        <DTableIcon symbol="department-single-select" />
      </div>
      <span className="department-name text-truncate">{name}</span>
    </div>
  );
}

DepartmentSingleSelectFormatter.propTypes = propTypes;

export default DepartmentSingleSelectFormatter;
