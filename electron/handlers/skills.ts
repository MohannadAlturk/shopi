import { ipcMain } from 'electron';
import Store from 'electron-store';
import { randomUUID } from 'crypto';

export interface Skill {
  id: string;
  name: string;
  content: string;
}

const DEFAULT_SKILLS: Skill[] = [
  {
    id: 'default-no-confirmation',
    name: 'Keine Bestätigung erwarten',
    content:
      'Führe die Aufgabe vollständig selbstständig aus. Stelle keine Rückfragen und warte auf keine ' +
      'Bestätigung, bevor du Änderungen vornimmst — du bekommst hier keine Antwort auf Rückfragen, da ' +
      'dies ein einmaliger, nicht-interaktiver Lauf ist. Triff bei Unklarheiten die sinnvollste ' +
      'Annahme selbst und setze die Änderung direkt um.',
  },
];

const store = new Store<{ skills: Skill[] }>();

export function setupSkillsHandlers() {

  ipcMain.handle('skills:get-all', () => {
    return store.get('skills', DEFAULT_SKILLS);
  });

  ipcMain.handle('skills:save', (_event, skill: { id?: string; name: string; content: string }) => {
    const skills = store.get('skills', DEFAULT_SKILLS);
    if (skill.id) {
      const index = skills.findIndex(s => s.id === skill.id);
      if (index !== -1) {
        skills[index] = { id: skill.id, name: skill.name, content: skill.content };
        store.set('skills', skills);
        return skills;
      }
    }
    const newSkill: Skill = { id: randomUUID(), name: skill.name, content: skill.content };
    const updated = [...skills, newSkill];
    store.set('skills', updated);
    return updated;
  });

  ipcMain.handle('skills:delete', (_event, id: string) => {
    const skills = store.get('skills', DEFAULT_SKILLS).filter(s => s.id !== id);
    store.set('skills', skills);
    return skills;
  });
}
