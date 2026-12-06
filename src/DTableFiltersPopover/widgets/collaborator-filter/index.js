import React, { Component, Fragment } from 'react';
import PropTypes from 'prop-types';
import { FILTER_PREDICATE_TYPE } from 'dtable-utils';
import DTableCustomizeSelect from '../../../DTableCustomizeSelect';
import DTableIcon from '../../../DTableIcon';
import { getLocale } from '../../../lang';

const propTypes = {
  filterIndex: PropTypes.number,
  filterTerm: PropTypes.oneOfType([PropTypes.array, PropTypes.string]), // Make the current bug execution the correct code, this can restore in this Component
  filter_predicate: PropTypes.string,
  collaborators: PropTypes.array,
  onSelectCollaborator: PropTypes.func,
  readonly: PropTypes.bool,
  placeholder: PropTypes.string,
  isInModal: PropTypes.bool,
  readOnly: PropTypes.bool,
};

class CollaboratorFilter extends Component {

  constructor(props) {
    super(props);
    this.supportMultipleSelectOptions = [
      FILTER_PREDICATE_TYPE.HAS_ANY_OF,
      FILTER_PREDICATE_TYPE.HAS_ALL_OF,
      FILTER_PREDICATE_TYPE.HAS_NONE_OF,
      FILTER_PREDICATE_TYPE.IS_EXACTLY,
    ];
  }

  createCollaboratorOptions = (filterIndex, collaborators, filterTerm) => {
    return collaborators.map((collaborator) => {
      return {
        value: { filterIndex, columnOption: collaborator },
        label: (
          <Fragment>
            <div className="select-option-name option-collaborator">
              <div className="collaborator-container">
                <div className="collaborator">
                  <span className="collaborator-avatar-container">
                    <img className="collaborator-avatar" alt={collaborator.name} src={collaborator.avatar_url} />
                  </span>
                  <span
                    className="collaborator-name text-truncate"
                    style={{ maxWidth: '200px' }}
                    title={collaborator.name}
                    aria-label={collaborator.name}
                  >{collaborator.name}
                  </span>
                </div>
              </div>
            </div>
          </Fragment>
        )
      };
    });
  };

  onClick = (e, collaborator) => {
    e.stopPropagation();
    this.props.onSelectCollaborator({ columnOption: collaborator });
  };

  render() {
    let { filterIndex, filterTerm, collaborators, placeholder, filter_predicate, isInModal, readOnly } = this.props;
    let isSupportMultipleSelect = this.supportMultipleSelectOptions.indexOf(filter_predicate) > -1 ? true : false;
    let selectedCollaborators = Array.isArray(filterTerm) && filterTerm.length > 0 && filterTerm.map((item) => {
      let collaborator = collaborators.find(c => c.email === item);
      if (!collaborator) return null;
      return (
        <div key={item} className="collaborator">
          <span className="collaborator-avatar-container">
            <img className="collaborator-avatar" alt={collaborator.name} src={collaborator.avatar_url} />
          </span>
          <span
            className="collaborator-name text-truncate"
            title={collaborator.name}
            aria-label={collaborator.name}
          >{collaborator.name}
          </span>
          <span className="remove-container">
            <span className="remove-icon" onClick={(e) => { this.onClick(e, collaborator); }}>
              <DTableIcon symbol="close" />
            </span>
          </span>
        </div>
      );
    });
    let selectCollaborators = Array.isArray(filterTerm) && filterTerm.length > 0 ? collaborators.filter(col => filterTerm.includes(col.email)) : [];
    let value = selectedCollaborators ? { value: selectCollaborators, label: (<>{selectedCollaborators}</>) } : {};
    let options = Array.isArray(filterTerm) ? this.createCollaboratorOptions(filterIndex, collaborators, filterTerm) : [];
    return (
      <DTableCustomizeSelect
        className="dtable-ui-collaborator-selector"
        value={value}
        onSelectOption={this.props.onSelectCollaborator}
        options={options}
        placeholder={placeholder}
        isLocked={readOnly}
        supportMultipleSelect={isSupportMultipleSelect}
        searchable={true}
        searchPlaceholder={getLocale('Search_collaborator')}
        isShowSelected={false}
        isInModal={isInModal}
      />
    );
  }
}

CollaboratorFilter.propTypes = propTypes;

export default CollaboratorFilter;
