import { cleanTrackName } from './tracks';

const quote = (name) => `“${name}”`;

/** Turns the result of an upload into short messages for the user (Spanish UI). */
export const describeUploadResult = ({ added, rejected, duplicates, failed }) => {
  const messages = [];

  if (added.length === 1) messages.push({ type: 'success', text: `Se agregó ${quote(added[0].name)}` });
  else if (added.length > 1) messages.push({ type: 'success', text: `Se agregaron ${added.length} canciones` });

  if (duplicates.length === 1) messages.push({ type: 'info', text: `${quote(cleanTrackName(duplicates[0].name))} ya estaba en la playlist` });
  else if (duplicates.length > 1) messages.push({ type: 'info', text: `${duplicates.length} archivos ya estaban en la playlist` });

  if (rejected.length === 1) messages.push({ type: 'warning', text: `${quote(rejected[0].name)} no es un archivo de audio` });
  else if (rejected.length > 1) messages.push({ type: 'warning', text: `${rejected.length} archivos no son de audio` });

  if (failed.length === 1) messages.push({ type: 'error', text: `No se pudo guardar ${quote(failed[0].name)}` });
  else if (failed.length > 1) messages.push({ type: 'error', text: `No se pudieron guardar ${failed.length} archivos` });

  return messages;
};
