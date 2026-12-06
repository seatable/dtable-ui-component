import React from 'react';
import PropTypes from 'prop-types';
import DTableIcon from '../DTableIcon';

const propTypes = {
  intent: PropTypes.string.isRequired,
  title: PropTypes.oneOfType([PropTypes.string, PropTypes.node]).isRequired,
  onRemove: PropTypes.func.isRequired,
  children: PropTypes.string,
  isRemovable: PropTypes.bool,
};

class Alert extends React.PureComponent {

  getIconSymbol(intent) {
    switch (intent) {
      case 'success':
        return 'check-circle-stroked';
      case 'warning':
        return 'exclamation-triangle-filled';
      case 'none':
        return 'exclamation-circle-filled';
      case 'danger':
        return 'exclamation-circle-filled';
      default:
        return 'check-circle-stroked';
    }
  }

  render() {
    const { intent, title, children, isRemovable, onRemove } = this.props;
    const iconSymbol = this.getIconSymbol(intent);
    return (
      <div className={`dtable-toast-alert-container ${intent || 'success'}`}>
        <div className="toast-alert-icon"><DTableIcon symbol={iconSymbol} /></div>
        <div className="toast-text-container">
          <p className="toast-text-title">{title}</p>
          {children ? <p className="toast-text-child">{children}</p> : null}
        </div>
        {isRemovable && (
          <div onClick={onRemove} className="toast-close">
            <span>&times;</span>
          </div>
        )}
      </div>
    );
  }
}

Alert.propTypes = propTypes;

export default Alert;
