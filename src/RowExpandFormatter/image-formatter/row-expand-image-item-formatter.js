import React, { Component } from 'react';
import PropTypes from 'prop-types';
import DTableToolTip from '../../DTableToolTip';
import DTableIcon from '../../DTableIcon';
import MediaQuery from 'react-responsive';
import { getLocale } from '../../lang';
import DeleteTip from '../../DeleteTip';

export default class RowExpandImageItemFormatter extends Component {

  static propTypes = {
    downloadFile: PropTypes.func,
    deleteFile: PropTypes.func,
    onImageClick: PropTypes.func,
    index: PropTypes.number.isRequired,
    url: PropTypes.string.isRequired,
    originalUrl: PropTypes.string,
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
    e.preventDefault();
    e.stopPropagation();
    this.position = {
      top: e.clientY,
      left: e.clientX,
    };
    this.setState({ isDeleteTipOpen: true });
  };

  onClickDownload = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const { downloadFile, originalUrl, url, column, row } = this.props;
    downloadFile(originalUrl || url, e, column, row);
  };

  onDelete = (e) => {
    e.stopPropagation();
    this.closeDeleteTip();
    this.props.deleteFile(this.props.index);
  };

  onClickImage = () => {
    this.props.onImageClick(this.props.index);
  };

  render() {
    const { url, originalUrl, column, index, readOnly, downloadFile, deleteFile } = this.props;
    const id = 'image-list-preview-item' + column.key + index;
    const sourceUrl = (originalUrl || url || '').split('?')[0];
    let name = sourceUrl.slice(sourceUrl.lastIndexOf('/') + 1);
    try {
      name = decodeURI(name);
    } catch {
      // keep raw name if malformed URI encoding
    }
    return (
      <>
        <div key={`image-${index}`} className="row-expand-item-image" id={id} onClick={this.onClickImage}>
          <img src={url} id={`item-image-${index}`} alt={name} />
          <div className="dtable-ui-image-icons-choice">
            {downloadFile &&
              <span className="image-icon" onClick={this.onClickDownload}>
                <DTableIcon symbol="download" />
              </span>
            }
            {!readOnly && deleteFile &&
              <span className="image-icon" onClick={this.onClickDelete}>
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
            deleteTip={getLocale('Are_you_sure_you_want_to_delete_this_image')}
          />
        }
        <MediaQuery query={'(min-width: 768px)'}>
          <DTableToolTip placement='bottom' target={id} >
            {name}
          </DTableToolTip>
        </MediaQuery>
      </>
    );
  }
}
