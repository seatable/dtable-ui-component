import React, { Component } from 'react';
import PropTypes from 'prop-types';
import DTableToolTip from '../../DTableToolTip';
import DTableIcon from '../../DTableIcon';
import { getLocale } from '../../lang';
import { getFileThumbnailInfo } from '../../utils/url';
import DeleteTip from '../../DeleteTip';

export default class RowExpandFileItemFormatter extends Component {

  static propTypes = {
    downloadFile: PropTypes.func,
    onOpenFile: PropTypes.func,
    deleteFile: PropTypes.func,
    index: PropTypes.number.isRequired,
    file: PropTypes.object.isRequired,
    column: PropTypes.object.isRequired,
    row: PropTypes.object,
    readOnly: PropTypes.bool,
  };

  constructor(props) {
    super(props);
    this.state = {
      isDeleteTipOpen: false,
    };
  }

  closeDeleteTip = () => {
    this.setState({ isDeleteTipOpen: false });
  };

  onClickDelete = (e) => {
    e.stopPropagation();
    this.position = {
      top: e.clientY,
      left: e.clientX,
    };
    this.setState({ isDeleteTipOpen: true });
  };

  onDelete = (e) => {
    e.stopPropagation();
    this.closeDeleteTip();
    this.props.deleteFile(this.props.index);
  };

  onOpenFile = (e) => {
    const { onOpenFile, file, column, row } = this.props;
    if (typeof onOpenFile === 'function') {
      onOpenFile(file, column, row, e);
    }
  };

  render() {
    const { file, column, row, index, readOnly, downloadFile, onOpenFile, deleteFile, config } = this.props;
    const id = 'file-list-preview-item' + column.key + index;
    const { fileIconUrl } = getFileThumbnailInfo(file, config, column, row);
    const hasOpenFile = typeof onOpenFile === 'function';
    return (
      <>
        <div
          key={`file-${index}`}
          className={`row-expand-item-file${hasOpenFile ? ' cursor-pointer' : ''}`}
          id={id}
          onClick={hasOpenFile ? this.onOpenFile : undefined}
        >
          <img src={fileIconUrl} id={`item-file-${index}`} alt={file.name} />
          <div className="dtable-ui-file-icons-choice">
            {downloadFile &&
              <span className="file-icon" onClick={(e) => { e.stopPropagation(); this.props.downloadFile(file, e, column, row); }}>
                <DTableIcon symbol="download" />
              </span>
            }
            {!readOnly && deleteFile &&
              <span className="file-icon" onClick={this.onClickDelete}>
                <DTableIcon symbol="close" />
              </span>
            }
          </div>
        </div>
        {this.state.isDeleteTipOpen &&
          <DeleteTip
            position={this.position}
            toggle={this.closeDeleteTip}
            handleDelete={this.onDelete}
            deleteTip={getLocale('Are_you_sure_you_want_to_delete_this_file')}
          />
        }
        <DTableToolTip placement='bottom' target={id} >
          {file.name}
        </DTableToolTip>
      </>
    );
  }
}
