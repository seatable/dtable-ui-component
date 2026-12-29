export const handleTriggerKeyDown = (event, activationKeys = ['Enter', ' ']) => {
  if (event.target !== event.currentTarget) return;
  if (!activationKeys.includes(event.key)) return;
  event.preventDefault();
  event.stopPropagation();
  if (!event.repeat) event.currentTarget.click();
};
