import React from 'react';
import PropTypes from 'prop-types';
import classnames from 'classnames';
import toaster from '../../toaster';
import { getTrimmedString } from '../../utils/editor-utils';
import { normalizeUrl, openUrlLink } from '../../utils/utils';

import './index.css';

const propTypes = {
  value: PropTypes.string,
  containerClassName: PropTypes.string,
};

class UrlFormatter extends React.Component {

  onOpenUrlLink = () => {
    const validUrl = normalizeUrl(getTrimmedString(this.props.value));
    try {
      openUrlLink(validUrl);
    } catch {
      toaster.danger('The url is invalid');
    }
  };

  render() {
    const { containerClassName, value } = this.props;
    const classname = classnames('dtable-ui cell-formatter-container url-formatter row-expand-jump-link-container', containerClassName);
    return (
      <div className={classname}>
        <span className="url-formatter-value row-expand-jump-link-value text-truncate">{value}</span>
        {getTrimmedString(value) &&
          <span className="dtable-font dtable-icon-url row-expand-jump-link-btn" onClick={this.onOpenUrlLink}></span>
        }
      </div>
    );
  }
}

UrlFormatter.propTypes = propTypes;

export default UrlFormatter;
