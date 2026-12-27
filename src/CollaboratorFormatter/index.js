import React from 'react';
import PropTypes from 'prop-types';
import classnames from 'classnames';
import CollaboratorItem from '../CollaboratorItem';

import './index.css';

const propTypes = {
  containerClassName: PropTypes.string,
  collaboratorClassName: PropTypes.string,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.array]),
  collaborators: PropTypes.arrayOf(PropTypes.exact({
    id: PropTypes.string,
    name_pinyin: PropTypes.string,
    email: PropTypes.string,
    name: PropTypes.string,
    contact_email: PropTypes.string,
    avatar_url: PropTypes.string,
    id_in_org: PropTypes.string,
  })),
  enableDeleteCollaborator: PropTypes.bool,
  onDeleteCollaborator: PropTypes.func,
  queryUser: PropTypes.func,
  collaboratorsCache: PropTypes.object,
  updateCollaboratorsCache: PropTypes.func,
};

// there will be there conditions
// 1 value is not exist, typeof value is array, but it's length is 0
// 2 value is exist, but can't find in collaborators
// 3 value is exist, typeof value is a string
// 4 value is exist, typeof value is array
class CollaboratorFormatter extends React.PureComponent {

  static defaultProps = {
    value: [],
  };

  getCollaborators = () => {
    let {
      value, collaborators, collaboratorClassName,
      enableDeleteCollaborator, onDeleteCollaborator,
      queryUser, collaboratorsCache, updateCollaboratorsCache,
    } = this.props;
    if (!Array.isArray(value)) {
      value = [value];
    }

    return value.map((item) => {
      let collaborator = collaborators.find(collaborator => collaborator.email === item);
      return (
        <CollaboratorItem
          key={item}
          className={collaboratorClassName}
          collaborator={collaborator || item}
          enableDeleteCollaborator={enableDeleteCollaborator}
          onDeleteCollaborator={onDeleteCollaborator}
          queryUser={queryUser}
          collaboratorsCache={collaboratorsCache}
          updateCollaboratorsCache={updateCollaboratorsCache}
        />
      );
    });
  };

  render() {
    const { containerClassName, value } = this.props;
    const classname = classnames('dtable-ui cell-formatter-container collaborator-formatter', containerClassName);
    if (!value || (Array.isArray(value) && value.length === 0)) {
      return (<div className={classname}></div>);
    }

    const collaborators = this.getCollaborators();
    return (
      <div className={classname}>
        {collaborators}
      </div>
    );
  }
}

CollaboratorFormatter.propTypes = propTypes;

export default CollaboratorFormatter;
