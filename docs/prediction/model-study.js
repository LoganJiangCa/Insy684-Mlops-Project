const notebookUrl = 'https://github.com/LoganJiangCa/Insy684-Mlops-Project/blob/main/notebooks/hotel_cancellation_prediction_MLflow.ipynb';

const families = [
  { id: 'trees', best: 2, versions: [
    { auc: 0.8111, precision: 0.7507, recall: 0.2777 },
    { auc: 0.8125, precision: 0.7728, recall: 0.2632 },
    { auc: 0.8170, precision: 0.7634, recall: 0.2642 },
  ] },
  { id: 'mlp', best: 0, versions: [
    { auc: 0.8130, precision: 0.7096, recall: 0.2940 },
    { auc: 0.8046, precision: 0.6906, recall: 0.3194 },
    { auc: 0.8091, precision: 0.6881, recall: 0.3179 },
  ] },
  { id: 'forest', best: 1, versions: [
    { auc: 0.7998, precision: 0.7560, recall: 0.2610 },
    { auc: 0.8111, precision: 0.7750, recall: 0.2448 },
    { auc: 0.8099, precision: 0.7789, recall: 0.2473 },
  ] },
  { id: 'svm', best: 0, versions: [
    { auc: 0.8021, precision: 0.6611, recall: 0.2501 },
    { auc: 0.8021, precision: 0.6610, recall: 0.2500 },
    { auc: 0.8016, precision: 0.6661, recall: 0.2528 },
  ] },
  { id: 'logistic', best: 1, versions: [
    { auc: 0.7982, precision: 0.6637, recall: 0.2742 },
    { auc: 0.7984, precision: 0.6636, recall: 0.2734 },
    { auc: 0.7982, precision: 0.6635, recall: 0.2744 },
  ] },
  { id: 'sgd', best: 2, versions: [
    { auc: 0.7950, precision: 0.6455, recall: 0.2504 },
    { auc: 0.7860, precision: 0.6478, recall: 0.2631 },
    { auc: 0.7959, precision: 0.6703, recall: 0.2665 },
  ] },
  { id: 'boost', best: 2, versions: [
    { auc: 0.7925, precision: 0.6949, recall: 0.3224 },
    { auc: 0.7925, precision: 0.6949, recall: 0.3224 },
    { auc: 0.7928, precision: 0.7070, recall: 0.3040 },
  ] },
  { id: 'bayes', best: 2, versions: [
    { auc: 0.7207, precision: 0.3678, recall: 0.7169 },
    { auc: 0.7208, precision: 0.3675, recall: 0.7190 },
    { auc: 0.7213, precision: 0.3676, recall: 0.7190 },
  ] },
];

const finalists = [
  { id: 'blend', auc: 0.8214 },
  { id: 'allFour', auc: 0.8203 },
  { id: 'trees', auc: 0.8170 },
  { id: 'mlp', auc: 0.8130 },
];

const messages = {
  en: {
    title: 'How the model was chosen',
    intro: 'We tested 8 types of classifier, each with 3 sets of inputs. We compared the 24 versions across five time periods, always training on earlier bookings and validating on later ones.',
    singleTitle: 'How one booking is scored',
    singleBody: 'Extra Trees V2 combines many randomized decision trees. MLP V0 is a neural network that learns how booking details interact. Each estimates a cancellation probability. The percentage above is the average of their two estimates, with equal weight.',
    whyTitle: 'Why these two?',
    whyBody: 'They catch different cases. Among bookings that either Extra Trees or MLP got wrong in validation, both got the same booking wrong 56.2% of the time. The overlap was 89.2% for Extra Trees and Random Forest. Pairing Extra Trees with MLP also produced the highest validation score.',
    comparison: 'Final model comparison',
    shortList: 'We shortlisted four models: Extra Trees, MLP, logistic regression and histogram gradient boosting. We then compared two blends on the same five validation folds.',
    rowTitle: 'Model', score: 'Mean ROC-AUC',
    blend: 'Extra Trees + MLP (50/50)', allFour: 'All four shortlisted models (equal weights)',
    trees: 'Extra Trees', mlp: 'Multilayer perceptron (MLP)', forest: 'Random forest', svm: 'Linear SVM',
    logistic: 'Logistic regression', sgd: 'Logistic regression (SGD)', boost: 'Histogram gradient boosting', bayes: 'Gaussian naïve Bayes',
    guide: 'A higher ROC-AUC means the model more often ranks a cancelled booking as riskier than a booking that was kept.',
    testTitle: 'Performance on later bookings',
    testBody: 'After choosing the blend, we tested it on 17,088 later bookings held out from model selection. Its ROC-AUC was 0.8040, compared with 0.7961 for Extra Trees alone.',
    versionsTitle: 'Compare the three versions of each model',
    version: 'Version', precision: 'Precision', recall: 'Recall', bestInFamily: 'Family best', selected: 'In ensemble',
    legend: 'Each family’s highest mean ROC-AUC is highlighted. Blue marks a family winner. Red marks the two winners combined in the final model.',
    versionGuide: 'V0 uses the original inputs. V1 removes the domestic-guest indicator but keeps country. V2 adds the estimated stay value (nightly rate × nights) to V1.',
    metricGuide: 'All scores are five-fold validation means. Precision measures how many predicted cancellations actually cancelled. Recall measures how many actual cancellations the model identified.',
    tieNote: 'Linear SVM V0 and V1 both round to 0.8021. We ranked the unrounded ROC-AUC and kept the earlier version for exact ties.',
    resultLabel: 'Selected ensemble',
    source: 'Training notebook, sections 14–15 and 17',
  },
  fr: {
    title: 'Comment avons-nous choisi le modèle ?',
    intro: 'Nous avons testé 8 familles de classifieurs avec 3 jeux de variables chacune. Nous avons comparé les 24 versions sur cinq périodes, en entraînant chaque modèle sur des réservations antérieures à celles utilisées pour la validation.',
    singleTitle: 'Comment le risque est calculé',
    singleBody: 'Extra Trees V2 combine plusieurs arbres de décision aléatoires. MLP V0 est un réseau de neurones qui apprend les interactions entre les caractéristiques d’une réservation. Chaque modèle estime la probabilité d’annulation. Le pourcentage affiché est la moyenne des deux estimations, à parts égales.',
    whyTitle: 'Pourquoi ces deux modèles ?',
    whyBody: 'Leurs erreurs diffèrent. Parmi les réservations mal classées par Extra Trees ou par le MLP en validation, les deux se trompaient sur la même réservation dans 56,2 % des cas. Ce taux atteignait 89,2 % pour Extra Trees et la forêt aléatoire. Le duo Extra Trees et MLP a aussi obtenu le meilleur score de validation.',
    comparison: 'Comparaison finale',
    shortList: 'Nous avons retenu quatre modèles : Extra Trees, MLP, régression logistique et boosting par gradient sur histogrammes. Nous avons ensuite comparé deux combinaisons sur les mêmes cinq périodes de validation.',
    rowTitle: 'Modèle', score: 'ROC-AUC moyenne',
    blend: 'Extra Trees + MLP (50/50)', allFour: 'Les quatre modèles retenus (poids égaux)',
    trees: 'Extra Trees', mlp: 'Perceptron multicouche (MLP)', forest: 'Forêt aléatoire', svm: 'SVM linéaire',
    logistic: 'Régression logistique', sgd: 'Régression logistique (SGD)', boost: 'Boosting par gradient sur histogrammes', bayes: 'Bayes naïf gaussien',
    guide: 'Une ROC-AUC plus élevée signifie que le modèle attribue plus souvent un risque supérieur à une réservation annulée qu’à une réservation maintenue.',
    testTitle: 'Résultats sur des réservations ultérieures',
    testBody: 'Après avoir choisi la combinaison, nous l’avons testée sur 17 088 réservations ultérieures, gardées à part pendant la sélection. Sa ROC-AUC atteint 0,8040, contre 0,7961 pour Extra Trees seul.',
    versionsTitle: 'Comparer les trois versions de chaque modèle',
    version: 'Version', precision: 'Précision', recall: 'Rappel', bestInFamily: 'Meilleure version', selected: 'Dans le modèle final',
    legend: 'La meilleure ROC-AUC moyenne de chaque famille est mise en évidence. Le bleu indique la meilleure version d’une famille. Le rouge distingue les deux versions retenues pour le modèle final.',
    versionGuide: 'V0 utilise les variables initiales. V1 conserve le pays et retire l’indicateur de clientèle nationale. V2 ajoute à V1 la valeur estimée du séjour (tarif par nuit × nombre de nuits).',
    metricGuide: 'Les scores sont les moyennes des cinq périodes de validation. La précision mesure la part des annulations prédites qui ont réellement eu lieu. Le rappel mesure la part des annulations réelles que le modèle a détectées.',
    tieNote: 'Pour le SVM linéaire, les scores de V0 et de V1 s’arrondissent tous deux à 0,8021. Le classement utilise les scores avant arrondissement. En cas d’égalité exacte, la première version est retenue.',
    resultLabel: 'Combinaison retenue',
    source: 'Carnet d’entraînement, sections 14 à 15 et 17',
  },
  zh: {
    title: '我们怎样选出这个模型',
    intro: '我们比较了 8 类分类模型，每类测试 3 套输入特征，共 24 个版本。验证分为五轮，每一轮都用较早的订单训练，再用较晚的订单验证。',
    singleTitle: '一笔订单的概率怎么算？',
    singleBody: 'Extra Trees V2 汇总许多随机决策树的判断。MLP V0 是多层神经网络，能学习订单特征之间的相互作用。两个模型各算一个取消概率，各占 50%，取平均值就是上方显示的概率。',
    whyTitle: '为什么把这两个放在一起？',
    whyBody: '它们容易判断错的订单不同。在验证集上，只看 Extra Trees 或 MLP 至少有一个判断错的订单，两者都判断错的占 56.2%。换成 Extra Trees 和随机森林，错误重合率达到 89.2%。实际比较后，Extra Trees 与 MLP 的组合也取得了最高验证分数。',
    comparison: '最终模型对比',
    shortList: '入围的四个模型是 Extra Trees、MLP、逻辑回归和直方图梯度提升。我们在相同的五轮验证中比较了两种组合。',
    rowTitle: '模型', score: '平均 ROC-AUC',
    blend: 'Extra Trees + MLP（各占 50%）', allFour: '四个入围模型（各占 25%）',
    trees: '极端随机树（Extra Trees）', mlp: '多层感知机（MLP）', forest: '随机森林', svm: '线性支持向量机',
    logistic: '逻辑回归', sgd: '逻辑回归（随机梯度下降）', boost: '直方图梯度提升', bayes: '高斯朴素贝叶斯',
    guide: 'ROC-AUC 越高，说明从实际取消和保留的订单中各取一笔时，模型越能把较高的风险分给实际取消的那笔。',
    testTitle: '在后续订单上的表现',
    testBody: '选定组合后，我们用未参与选型的 17,088 笔后续订单做最终测试。双模型组合的 ROC-AUC 为 0.8040，单用 Extra Trees 为 0.7961。',
    versionsTitle: '每类模型的三个版本，哪个表现最好？',
    version: '版本', precision: '精确率', recall: '召回率', bestInFamily: '组内最佳', selected: '入选集成',
    legend: '每类模型按平均 ROC-AUC 选出最佳版本。蓝色表示组内最佳，红色表示该版本还入选了最终集成。',
    versionGuide: 'V0 使用原始特征。V1 保留客人所在国家，去掉“是否为本国客人”。V2 在 V1 上加入预计住宿金额（每晚房价 × 入住晚数）。',
    metricGuide: '各项分数均为五轮验证的平均值。精确率看“被预测会取消的订单里，有多少真的取消了”。召回率看“所有实际取消的订单里，模型找出了多少”。',
    tieNote: '线性 SVM 的 V0 和 V1 显示出来都是 0.8021。排名使用未四舍五入的 ROC-AUC，完全相同时选较早版本。',
    resultLabel: '最终入选组合',
    source: '训练 notebook 第 14、15 和 17 节',
  },
};

function renderFamily(family, copy, formatter, inEnsemble) {
  const rows = family.versions.map(({ auc, precision, recall }, index) => {
    const best = index === family.best;
    const selected = best && inEnsemble;
    const label = best ? ` <small class="selection-label">${selected ? copy.selected : copy.bestInFamily}</small>` : '';
    const group = index === 0
      ? `<th scope="rowgroup" class="family-name" rowspan="${family.versions.length}">${copy[family.id]}</th>`
      : '';
    return `<tr class="${selected ? 'ensemble-member' : best ? 'family-best' : ''}">
      ${group}<th scope="row" class="version-name">V${index}${label}</th>
      <td class="version-auc">${formatter.format(auc)}</td>
      <td>${formatter.format(precision)}</td><td>${formatter.format(recall)}</td>
    </tr>`;
  }).join('');
  return `<tbody>${rows}</tbody>`;
}

export function renderModelStudy(lang = 'en') {
  const section = document.getElementById('models');
  if (!section) return;
  const copy = messages[lang] ?? messages.en;
  const formatter = new Intl.NumberFormat(lang, { minimumFractionDigits: 4, maximumFractionDigits: 4 });
  const members = new Set(['trees', 'mlp']);
  const comparison = finalists.map(({ id, auc }) => {
    const family = families.find(candidate => candidate.id === id);
    const version = family ? ' V' + family.best : '';
    const selected = id === 'blend' ? `<small class="selection-label">${copy.resultLabel}</small>` : '';
    return `<tr><th scope="row">${copy[id]}${version}${selected}</th><td>${formatter.format(auc)}</td></tr>`;
  }).join('');
  const familyRows = families.map(family =>
    renderFamily(family, copy, formatter, members.has(family.id))
  ).join('');

  section.innerHTML = `
    <header class="study-heading">
      <h2 id="models-title">${copy.title}</h2>
      <p>${copy.intro}</p>
    </header>
    <section class="version-study" aria-labelledby="versions-heading">
      <h3 id="versions-heading">${copy.versionsTitle}</h3>
      <p>${copy.versionGuide}</p>
      <p class="version-legend" id="version-legend">${copy.legend}</p>
      <div class="version-scroll" tabindex="0" role="region" aria-labelledby="versions-heading">
        <table class="version-table" aria-labelledby="versions-heading" aria-describedby="version-legend">
          <thead><tr><th scope="col">${copy.rowTitle}</th><th scope="col">${copy.version}</th><th scope="col">ROC-AUC</th><th scope="col">${copy.precision}</th><th scope="col">${copy.recall}</th></tr></thead>
          ${familyRows}
        </table>
      </div>
      <p class="study-note version-guide">${copy.tieNote}</p>
      <p class="study-note version-guide">${copy.metricGuide}</p>
    </section>
    <div class="study-columns">
      <div class="study-explainer">
        <h3>${copy.singleTitle}</h3><p>${copy.singleBody}</p>
        <h3>${copy.whyTitle}</h3><p>${copy.whyBody}</p>
      </div>
      <div class="study-comparison">
        <h3 id="finalists-title">${copy.comparison}</h3><p>${copy.shortList}</p>
        <table class="study-table finalists" aria-labelledby="finalists-title">
          <thead><tr><th scope="col">${copy.rowTitle}</th><th scope="col">${copy.score}</th></tr></thead>
          <tbody>${comparison}</tbody>
        </table>
        <p class="study-note">${copy.guide}</p>
      </div>
    </div>
    <div class="study-result"><h3>${copy.testTitle}</h3><p>${copy.testBody}</p></div>
    <a class="study-source" href="${notebookUrl}">${copy.source}</a>`;
}
