import React, { useState, useCallback, useEffect, useMemo, Fragment } from 'react';
import PropTypes from 'prop-types';
import classnames from 'classnames';
import FileItemFormatter from '../FileItemFormatter';
import ImagePreviewerLightbox from '../ImagePreviewerLightbox';
import { imageCheck } from '../utils/url';

import './index.css';

const FileFormatter = ({
  isSample = false,
  value = [],
  containerClassName = '',
  renderItem,
  isSupportOpenFile = false,
  onOpenFile,
  preferCustomOpenFile = false,
  server,
  workspaceID,
  dtableUuid,
  getImageUrl,
  downloadImage,
}) => {
  const [largeImageIndex, setLargeImageIndex] = useState(-1);
  const [fileImageUrlList, setFileImageUrlList] = useState([]);

  const getFileItemImageUrlList = useCallback((value) => {
    let newFileImageUrlList = [];
    value.forEach(fileItem => {
      if (!fileItem) return;
      const { url, name } = fileItem;
      const hasUrl = typeof url === 'string' && url.length > 0;
      const assetFileIndex = hasUrl ? url.indexOf('/asset') : -1;
      if (hasUrl && (assetFileIndex > -1 || typeof getImageUrl === 'function')) {
        const isImage = imageCheck(name);
        if (isImage) {
          newFileImageUrlList.push(url);
        }
      }
    });
    setFileImageUrlList(newFileImageUrlList);
  }, [getImageUrl]);

  const displayImageUrlList = useMemo(() => (
    typeof getImageUrl === 'function'
      ? fileImageUrlList.map((url) => getImageUrl(url))
      : fileImageUrlList
  ), [fileImageUrlList, getImageUrl]);

  const handleLightboxDownload = useCallback((imgUrl, e) => {
    if (typeof downloadImage !== 'function') return;
    const idx = displayImageUrlList.indexOf(imgUrl);
    const origUrl = idx >= 0 ? fileImageUrlList[idx] : imgUrl;
    downloadImage(origUrl, e);
  }, [displayImageUrlList, downloadImage, fileImageUrlList]);

  useEffect(() => {
    if (!isSupportOpenFile) return;
    getFileItemImageUrlList(value);
  }, [value, getFileItemImageUrlList, isSupportOpenFile]);

  const showLargeImage = useCallback((imageIndex) => {
    setLargeImageIndex(imageIndex);
  }, []);

  const openFile = useCallback((fileItem) => {
    if (!isSupportOpenFile || !fileItem) return;
    let openFileUrl = typeof fileItem.url === 'string' ? fileItem.url : '';
    let assetFileIndex = openFileUrl.indexOf('/asset');
    let previewerUrl = assetFileIndex > -1 ? openFileUrl.replace('/asset', '/asset-preview') : openFileUrl;
    if (preferCustomOpenFile && typeof onOpenFile === 'function') {
      onOpenFile(fileItem, previewerUrl);
      return;
    }
    const imageIndex = fileImageUrlList.indexOf(openFileUrl);
    if (imageIndex > -1) {
      showLargeImage(imageIndex);
      return;
    }
    if (assetFileIndex > -1) {
      if (typeof onOpenFile === 'function') {
        onOpenFile(previewerUrl);
      } else {
        window.open(previewerUrl, '_blank');
      }
    }
  }, [fileImageUrlList, isSupportOpenFile, onOpenFile, preferCustomOpenFile, showLargeImage]);

  const moveNext = useCallback(() => {
    setLargeImageIndex((prevIndex) => (prevIndex + 1) % fileImageUrlList.length);
  }, [fileImageUrlList]);

  const movePrev = useCallback(() => {
    setLargeImageIndex((prevIndex) => (prevIndex + fileImageUrlList.length - 1) % fileImageUrlList.length);
  }, [fileImageUrlList]);

  const hideLargeImage = useCallback(() => {
    setLargeImageIndex(-1);
  }, []);

  const className = classnames('dtable-ui cell-formatter-container file-formatter', containerClassName);

  if (!Array.isArray(value) || value.length === 0) {
    return null;
  }

  if (isSample) {
    const item = value[0];
    return (
      <div className={className}>
        <FileItemFormatter file={item}/>
        {value.length !== 1 && <span className="file-item-count">{`+${value.length}`}</span>}
      </div>
    );
  }

  return (
    <div className={className}>
      {value.map((item, index) => {
        const dom = (<FileItemFormatter openFile={openFile} file={item} config={{ server, dtableUuid, workspaceID, getImageUrl }} />);
        if (renderItem) return (<Fragment key={index}>{renderItem(dom)}</Fragment>);
        return (<Fragment key={index}>{dom}</Fragment>);
      })}
      {largeImageIndex > -1 && (
        <ImagePreviewerLightbox
          server={server}
          workspaceID={workspaceID}
          dtableUuid={dtableUuid}
          readOnly={true}
          imageItems={displayImageUrlList}
          imageIndex={largeImageIndex}
          closeImagePopup={hideLargeImage}
          moveToPrevImage={movePrev}
          moveToNextImage={moveNext}
          downloadImage={downloadImage ? handleLightboxDownload : undefined}
        />
      )}
    </div>
  );
};

FileFormatter.propTypes = {
  isSample: PropTypes.bool,
  value: PropTypes.array,
  containerClassName: PropTypes.string,
  renderItem: PropTypes.func,
  onOpenFile: PropTypes.func,
  isSupportOpenFile: PropTypes.bool,
  preferCustomOpenFile: PropTypes.bool,
  server: PropTypes.string,
  workspaceID: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  dtableUuid: PropTypes.string,
  getImageUrl: PropTypes.func,
  downloadImage: PropTypes.func
};

export default FileFormatter;
