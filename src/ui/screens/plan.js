import { CONFIG } from '../../config.js';
import { allLanguages } from '../../core/catalog.js';
import { t } from '../../core/i18n.js';
import { isEnabled, level, setLevel, SKILL_PARTS, togglePart } from '../../core/plan.js';
import { button, chips, header, page } from '../components.js';
import { refresh } from '../navigation.js';

export const planScreen = {
  render() {
    const parts = [...allLanguages().map(({ meta }) => ({ value: meta.id, label: meta.name })), ...SKILL_PARTS.map(part => ({ value: part, label: t(`plan.${part}`) }))];
    return header({ title: t('plan.settings'), back: 'home' }) + page(`<h3>${t('plan.level')}</h3>
      ${chips(CONFIG.plan.levels.map(({ id }) => ({ value: id, label: t(`plan.levels.${id}`) })), level().id, { act: 'setLevel' })}
      <p class="dim">${t('plan.levelDetail', level())}</p><h3>${t('plan.parts')}</h3>
      ${chips(parts, parts.map(part => part.value).filter(isEnabled), { act: 'togglePart' })}
      <p class="dim">${t('plan.partsDetail')}</p>${button(t('common.done'), { go: 'home' }, { style: 'solid' })}`);
  },
  actions: {
    setLevel: ({ value }) => { setLevel(value); refresh(); },
    togglePart: ({ value }) => { togglePart(value); refresh(); },
  },
};
