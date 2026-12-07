// Separate inspection stages share the durable uploader, but never the same slots.
const eliminationPath = /\/elim_d\d+_/;
export function inspectionAngle(angle, stage, division) {
  return stage === 'elimination' ? `elim_d${Number(division)}_${angle}` : angle;
}
export function inspectionTeam(team, stage, division) {
  if (!team) return team;
  const prefix = `elim_d${Number(division)}_`;
  const elimination = stage === 'elimination';
  const inStage = path => elimination ? path.includes(`/${prefix}`) : !eliminationPath.test(path);
  return {...team, inspectionStage: stage,
    photoKeys: (team.photoKeys || []).filter(inStage),
    allPhotoKeys: (team.allPhotoKeys || []).filter(inStage),
    _pendingRobotPhotos: (team._pendingRobotPhotos || []).filter(photo => elimination ? photo.angle.startsWith(prefix) : !photo.angle.startsWith('elim_d'))
      .map(photo => elimination ? {...photo, angle: photo.angle.slice(prefix.length)} : photo),
  };
}
export function eliminationTeams(teams, alliances) {
  const selected = new Set(Object.values(alliances || {}).filter(row => Array.isArray(row) && row.filter(Boolean).length >= 2).flat());
  return teams.filter(team => selected.has(team.number));
}
