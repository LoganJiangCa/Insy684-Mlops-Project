const repository = 'https://github.com/LoganJiangCa/Insy684-Mlops-Project';
const sources = {
  compose: repository + '/blob/main/docker-compose.yml',
  model: repository + '/blob/main/hotel_training_flow.py',
  api: repository + '/blob/main/docs/model-api.md',
  monitor: repository + '/blob/main/docs/monitoring.md',
  checks: repository + '/actions',
  dashboard: repository + '#monitoring-dashboard',
  setup: repository + '#run-the-hotel-model-today',
};

const workflow = {
  en: {
    title: 'Project workflow',
    intro: 'This public demo scores a booking in your browser. In our course project, the hotel form sends the same booking to an API, which records the result so the team can monitor it.',
    launch: 'Start the project with Docker Compose',
    launchBody: 'Docker packages the services with their dependencies. After configuring the project’s .env file, one command starts the nine services together.',
    setup: 'Local setup guide', compose: 'Compose configuration',
    runtime: 'From training to a booking prediction',
    steps: [
      ['Train and register a model', 'Prefect checks the hotel data, splits bookings by arrival date and trains Extra Trees and MLP. MLflow records the experiments, registers the ensemble and passes the verified model version to the API.', 'Training code'],
      ['Score and record one booking', 'The hotel form sends 22 booking fields to FastAPI via POST /predict. The API returns the probability and flags bookings above 45% for follow-up. The sample scores 12.6%, so it needs no follow-up. PostgreSQL stores the prediction with its request ID and model version.', 'API guide'],
      ['Monitor a stream of bookings', 'The simulator sends bookings with known outcomes. Evidently checks how the booking mix and model performance change. Prometheus collects request counts, latency and errors. Grafana displays these signals and raises alerts.', 'Monitoring guide'],
    ],
    release: 'What happens when code changes?',
    releaseSteps: [
      ['Open a pull request', 'A teammate develops on a feature branch and opens a pull request for another teammate to review.'],
      ['Run CI in GitHub Actions', 'Continuous integration (CI) automatically checks the code and runs tests. Integration tests exercise a booking from the form to the API and database. The monitoring test checks that simulated drift triggers an alert.'],
      ['Publish Docker images', 'After a merge to main, each component’s workflow publishes its image to GitHub Container Registry (GHCR) when its checks pass. The four images package training, the API, the frontend and monitoring.'],
    ],
    checks: 'See the GitHub Actions runs',
    demoTitle: 'What did the drift alert catch?',
    demo: 'In the recorded demo, the simulator changed the mix of incoming bookings. The share of features showing drift rose from 5% to 50%, and Grafana raised the input-drift alert.',
    dashboard: 'View the before-and-after dashboards',
  },
  fr: {
    title: 'Parcours du projet',
    intro: 'Cette démo publique calcule le risque dans votre navigateur. Dans notre projet de cours, le formulaire de l’hôtel envoie la même réservation à une API qui consigne le résultat pour que l’équipe puisse en assurer le suivi.',
    launch: 'Démarrer le projet avec Docker Compose',
    launchBody: 'Docker regroupe chaque service avec ses dépendances. Une fois le fichier .env du projet configuré, une seule commande lance les neuf services.',
    setup: 'Guide de démarrage local', compose: 'Configuration de Compose',
    runtime: 'De l’entraînement à la prédiction',
    steps: [
      ['Entraîner et enregistrer le modèle', 'Prefect vérifie les données, répartit les réservations par date d’arrivée et entraîne Extra Trees et le MLP. MLflow consigne les expériences et enregistre la version du modèle combiné. L’API charge cette version après vérification.', 'Code d’entraînement'],
      ['Évaluer et consigner une réservation', 'Le formulaire envoie 22 champs à FastAPI via POST /predict. L’API renvoie la probabilité et recommande un suivi au-delà de 45 %. La réservation donnée en exemple obtient 12,6 % et ne nécessite aucun suivi. PostgreSQL conserve la prédiction avec l’identifiant de la requête et la version du modèle.', 'Guide de l’API'],
      ['Surveiller les réservations au fil du temps', 'Le simulateur envoie des réservations dont l’issue est connue. Evidently mesure les changements dans le profil des réservations et la performance du modèle. Prometheus collecte le nombre de requêtes, la latence et les erreurs. Grafana affiche ces indicateurs et déclenche les alertes.', 'Guide de suivi'],
    ],
    release: 'Que se passe-t-il quand le code change ?',
    releaseSteps: [
      ['Proposer une modification', 'Un membre de l’équipe travaille sur une branche puis ouvre une pull request pour qu’un collègue la relise.'],
      ['Lancer la CI avec GitHub Actions', 'L’intégration continue (CI) vérifie automatiquement le code et exécute les tests. Les tests d’intégration suivent une réservation du formulaire à l’API et à la base de données. Un autre test vérifie qu’une dérive simulée déclenche une alerte.'],
      ['Publier les images Docker', 'Après la fusion dans main, chaque composant dont les vérifications réussissent publie son image dans GitHub Container Registry (GHCR). Les quatre images servent à l’entraînement, à l’API, à l’interface web et à la surveillance.'],
    ],
    checks: 'Voir les exécutions dans GitHub Actions',
    demoTitle: 'Quel changement a déclenché l’alerte ?',
    demo: 'Dans notre démo enregistrée, le simulateur a modifié le profil des réservations entrantes. La part des variables présentant une dérive est passée de 5 % à 50 %. Grafana a alors déclenché l’alerte de dérive des données.',
    dashboard: 'Voir le tableau de bord avant et après',
  },
  zh: {
    title: '项目流程',
    intro: '这个公开网页直接在浏览器里计算一笔订单的取消概率。在课程项目里，酒店员工提交相同的订单后，网页会调用预测 API，把结果存下来，供团队持续监控。',
    launch: '用 Docker Compose 启动整个项目',
    launchBody: 'Docker 把每个服务和运行它需要的软件打包在一起。按仓库说明配置好 .env 文件后，在项目目录运行这条命令，就能一起启动 9 个服务。',
    setup: '本地启动说明', compose: '查看 Compose 配置',
    runtime: '一笔订单如何得到预测',
    steps: [
      ['训练模型，保存可调用的版本', 'Prefect 先检查酒店数据，再按入住日期划分数据，随后训练 Extra Trees 和 MLP。MLflow 记录实验并登记集成模型。验证通过后，API 加载这个确切版本。', '查看训练代码'],
      ['预测一笔订单，记录结果', '酒店网页把 22 个订单字段发给 FastAPI 的 POST /predict 接口。API 返回取消概率，超过 45% 就建议员工跟进。示例订单为 12.6%，无需跟进。PostgreSQL 用请求编号保存预测结果和模型版本，方便日后查回这笔订单。', '查看 API 说明'],
      ['观察一批订单，发现异常', '模拟器连续发送已知最终结果的订单。Evidently 检查新订单的特征分布和模型表现有没有变化。Prometheus 收集请求量、响应时间和错误。Grafana 把这些指标画在看板上，达到报警条件就提醒团队。', '查看监控说明'],
    ],
    release: '队友改完代码后，怎样交付？',
    releaseSteps: [
      ['提交代码，请队友审核', '每个人在自己的功能分支上开发，完成后发起 Pull Request（PR），由另一位队友审核。'],
      ['GitHub Actions 自动跑 CI', 'CI（持续集成）会自动检查代码并运行测试。集成测试会实际走一遍“网页提交订单、API 返回结果、数据库写入记录”。监控测试还会模拟数据漂移，检查报警是否触发。'],
      ['把通过测试的版本发布为镜像', '代码合并到 main 后，各组件通过自己的检查，GitHub Actions 就把相应的 Docker 镜像发布到 GHCR（GitHub 容器镜像仓库）。项目发布四种镜像，分别用于训练、API、网页和监控。'],
    ],
    checks: '查看 GitHub Actions 运行记录',
    demoTitle: '这次演示里，报警抓到了什么？',
    demo: '模拟器改变了送进系统的订单构成。出现分布漂移的输入特征占比从 5% 升到 50%，Grafana 触发了输入漂移报警。',
    dashboard: '对照正常流量和漂移后的看板',
  },
};

function renderSteps(steps, links = []) {
  return steps.map(([title, description, label], index) => {
    const link = links[index];
    return `<li><h4>${title}</h4><p>${description}</p>${link ? `<a href="${link}">${label}</a>` : ''}</li>`;
  }).join('');
}

export function renderWorkflow(lang) {
  const section = document.getElementById('workflow');
  const t = workflow[lang] ?? workflow.en;
  section.innerHTML = `
    <header class="study-heading"><h2 id="workflow-title">${t.title}</h2><p>${t.intro}</p></header>
    <div class="workflow-start">
      <div><h3>${t.launch}</h3><p>${t.launchBody}</p></div>
      <div><code dir="ltr">docker compose up -d --build</code><div class="workflow-links"><a href="${sources.setup}">${t.setup}</a><a href="${sources.compose}">${t.compose}</a></div></div>
    </div>
    <div class="workflow-lanes">
      <section><h3>${t.runtime}</h3><ol>${renderSteps(t.steps, [sources.model, sources.api, sources.monitor])}</ol>
        <aside class="workflow-evidence"><h4>${t.demoTitle}</h4><p>${t.demo}</p><a href="${sources.dashboard}">${t.dashboard}</a></aside>
      </section>
      <section><h3>${t.release}</h3><ol>${renderSteps(t.releaseSteps)}</ol><a href="${sources.checks}">${t.checks}</a></section>
    </div>`;
}
