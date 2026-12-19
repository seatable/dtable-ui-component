import React, { useEffect, useState } from 'react';
import { isValidEmail } from 'dtable-utils';
import Collaborator from './collaborator';
import DefaultAvatar from '../assets/images/avatar/default_avatar.png';
import { getLocale } from '../lang';

const CollaboratorItem = ({
  className,
  collaborator: value,
  collaborators,
  queryUser,
  collaboratorsCache = {},
  updateCollaboratorsCache = () => {},
  enableDeleteCollaborator = false,
  onDeleteCollaborator,
}) => {
  const [collaborator, setCollaborator] = useState(null);

  useEffect(() => {
    let isMounted = true;
    if (!value) {
      isMounted && setCollaborator(null);
      return () => isMounted = false;
    }
    if (Object.prototype.toString.call(value).slice(8, -1) === 'Object') {
      isMounted && setCollaborator(value);
      return () => isMounted = false;
    }
    let collaborator = collaborators && collaborators.find(c => c.email === value);
    if (collaborator) {
      isMounted && setCollaborator(collaborator);
      return () => isMounted = false;
    }

    if (value === 'anonymous') {
      collaborator = {
        email: 'anonymous',
        name: 'anonymous',
        avatar_url: DefaultAvatar,
        name_pinyin: 'anonymous',
      };
      isMounted && setCollaborator(collaborator);
      return () => isMounted = false;
    }

    collaborator = collaboratorsCache[value];
    if (collaborator) {
      isMounted && setCollaborator(collaborator);
      return () => isMounted = false;
    }

    if (!isValidEmail(value)) {
      collaborator = {
        email: value,
        name: value,
        avatar_url: DefaultAvatar,
      };
      updateCollaboratorsCache(collaborator);
      isMounted && setCollaborator(collaborator);
      return () => isMounted = false;
    }

    if (!queryUser) {
      collaborator = {
        email: value,
        name: getLocale('Unknown'),
        avatar_url: DefaultAvatar,
      };
      updateCollaboratorsCache(collaborator);
      return () => isMounted = false;
    }

    queryUser && queryUser(value, (userMap) => {
      collaborator = userMap[value];
      updateCollaboratorsCache(collaborator);
      isMounted && setCollaborator(collaborator);
    });
    return () => isMounted = false;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  if (!collaborator) return null;

  return (
    <Collaborator
      collaborator={collaborator}
      className={className}
      enableDeleteCollaborator={enableDeleteCollaborator}
      onDeleteCollaborator={onDeleteCollaborator}
    />
  );
};

export default CollaboratorItem;
