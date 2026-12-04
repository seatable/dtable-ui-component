import React from 'react';
import PropTypes from 'prop-types';
import { openEmailLink } from '../../../utils/utils';
import DTableIcon from '../../../DTableIcon';

import './index.css';

class RowExpandMBEmailEditor extends React.Component {

  constructor(props) {
    super(props);
    const { row, column, valueKey } = props;
    this.state = {
      value: row[column[valueKey]] || '',
    };
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    const { column, row, valueKey } = nextProps;
    if (row._id !== this.props.row._id) {
      this.setState({ value: row[column[valueKey]] || '' });
    }
  }

  onBlur = () => {
    const { onCommit } = this.props;
    const updated = this.state.value.trim();
    onCommit(updated);
  };

  onChange = (e) => {
    const value = e.target.value;
    if (value === this.state.value) return;
    this.setState({ value });
  };

  onCut = (e) => {
    e.stopPropagation();
  };

  onPaste = (e) => {
    e.stopPropagation();
  };

  onOpenEmailLink = () => {
    openEmailLink(this.state.value);
  };

  render() {
    const { value } = this.state;
    return (
      <div className="dtable-ui-mobile-row-expand-input-editor-container position-relative dtable-ui-mobile-row-expand-url-editor-container">
        <input
          type="text"
          onFocus={this.onFocus}
          onBlur={this.onBlur}
          onCut={this.onCut}
          onPaste={this.onPaste}
          onChange={this.onChange}
          className="form-control dtable-ui-mobile-row-expand-url-input"
          value={value}
          onKeyDown={this.onKeyDown}
        />
        {(value && value.trim()) && (
          <span aria-hidden="true" className="dtable-ui-mobile-row-expand-jump-link" onClick={this.onOpenEmailLink}>
            <DTableIcon symbol="email" />
          </span>
        )}
      </div>
    );
  }
}

RowExpandMBEmailEditor.propTypes = {
  column: PropTypes.object,
  row: PropTypes.object,
  onCommit: PropTypes.func.isRequired,
};

export default RowExpandMBEmailEditor;
