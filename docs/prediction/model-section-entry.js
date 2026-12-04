import { renderModelStudy } from './model-study.js';
import { renderWorkflow } from './workflow.js';

function renderProjectSections(language) {
  renderModelStudy(language);
  renderWorkflow(language);
}

renderProjectSections(document.documentElement.lang.split('-')[0]);
document.addEventListener('panel-language-change', event => renderProjectSections(event.detail.lang));
