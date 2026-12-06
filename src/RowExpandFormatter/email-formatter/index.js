import React from 'react';
import PropTypes from 'prop-types';
import classnames from 'classnames';
import DTableIcon from '../../DTableIcon';
import { getTrimmedString } from '../../utils/editor-utils';
import { openEmailLink } from '../../utils/utils';

import './index.css';

const propTypes = {
  value: PropTypes.string,
  containerClassName: PropTypes.string,
};

class RowExpandEmailFormatter extends React.Component {

  onOpenEmailLink = () => {
    openEmailLink(this.props.value);
  };

  render() {
    const { containerClassName, value } = this.props;
    let classname = classnames('dtable-ui cell-formatter-container email-formatter row-expand-jump-link-container', containerClassName);
    return (
      <div className={classname}>
        <span className="email-formatter-value row-expand-jump-link-value text-truncate">{value}</span>
        {getTrimmedString(value) &&
          <span className="row-expand-jump-link-btn" onClick={this.onOpenEmailLink}>
            <DTableIcon symbol="email" />
          </span>
        }
      </div>
    );
  }
}

RowExpandEmailFormatter.propTypes = propTypes;

export default RowExpandEmailFormatter;
