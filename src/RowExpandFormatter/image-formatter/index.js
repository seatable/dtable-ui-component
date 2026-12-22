import React, { Fragment } from 'react';
import PropTypes from 'prop-types';
import classnames from 'classnames';
import RowExpandImageImageFormatter from './row-expand-image-item-formatter';
import ImagePreviewerLightbox from '../../ImagePreviewerLightbox';

import './index.css';

export default class RowExpandImageFormatter extends React.Component {

  static propTypes = {
    readOnly: PropTypes.bool,
    value: PropTypes.oneOfType([PropTypes.string, PropTypes.array]),
    server: PropTypes.string,
    containerClassName: PropTypes.string,
    deleteFile: PropTypes.func,
    downloadImage: PropTypes.func,
    rotateImage: PropTypes.func,
    onViewOriginal: PropTypes.func,
    moveToPrevRowImage: PropTypes.func,
    moveToNextRowImage: PropTypes.func,
    onCloseCallback: PropTypes.func,
    column: PropTypes.object,
    row: PropTypes.object,
    config: PropTypes.object,
  };

  static defaultProps = {
    readOnly: true,
    value: [],
    server: '',
    containerClassName: '',
  };

  constructor(props) {
    super(props);
    this.state = {
      isPreviewImage: false,
      previewImageIndex: -1,
    };
  }

  onImageClick = (index) => {
    this.setState({ isPreviewImage: true, previewImageIndex: index });
  };

  closeImagePopup = () => {
    if (this.props.onCloseCallback) {
      this.props.onCloseCallback();
    }
    this.setState({ isPreviewImage: false, previewImageIndex: -1 });
  };

  movePrev = () => {
    let images = this.props.value;
    this.setState(prevState => ({
      previewImageIndex: (prevState.previewImageIndex + images.length - 1) % images.length,
    }));
  };

  moveNext = () => {
    let images = this.props.value;
    this.setState(prevState => ({
      previewImageIndex: (prevState.previewImageIndex + 1) % images.length,
    }));
  };

  render() {
    const { value, server, containerClassName, readOnly, column, row, config } = this.props;
    const { isPreviewImage, previewImageIndex } = this.state;
    if (!Array.isArray(value) || value.length === 0) {
      return null;
    }
    const getImageUrl = config && typeof config.getImageUrl === 'function' ? config.getImageUrl : null;
    const displayImages = getImageUrl ? value.map((item) => getImageUrl(item, column, row)) : value;
    const handleLightboxDownload = this.props.downloadImage
      ? (imgUrl, e) => {
        const idx = displayImages.indexOf(imgUrl);
        const origUrl = idx >= 0 ? value[idx] : imgUrl;
        this.props.downloadImage(origUrl, e, column, row);
      }
      : undefined;

    return (
      <Fragment>
        <div className={classnames('dtable-ui cell-formatter-container row-expand-image-formatter', containerClassName)}>
          {value.map((item, index) => {
            return (
              <RowExpandImageImageFormatter
                url={displayImages[index]}
                originalUrl={item}
                key={index}
                index={index}
                column={column}
                row={row}
                downloadFile={this.props.downloadImage}
                deleteFile={this.props.deleteFile}
                readOnly={readOnly}
                onImageClick={this.onImageClick}
              />
            );
          })}
        </div>
        {isPreviewImage && (
          <ImagePreviewerLightbox
            imageItems={displayImages}
            imageIndex={previewImageIndex}
            closeImagePopup={this.closeImagePopup}
            moveToPrevImage={this.movePrev}
            moveToNextImage={this.moveNext}
            deleteImage={this.props.deleteFile}
            downloadImage={handleLightboxDownload}
            onRotateImage={this.props.rotateImage}
            onViewOriginal={this.props.onViewOriginal}
            readOnly={readOnly}
            server={server}
            moveToPrevRowImage={this.props.moveToPrevRowImage}
            moveToNextRowImage={this.props.moveToNextRowImage}
          />
        )}
      </Fragment>
    );
  }
}
