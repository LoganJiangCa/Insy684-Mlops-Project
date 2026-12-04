import { months } from './booking.js';

export const locales = { en: 'en', fr: 'fr', zh: 'zh-CN' };
const languages = Object.keys(locales);
const copy = {
  pageTitle: ['Hotel Booking Cancellation Prediction (Deep Learning) · Reservation Intelligence', 'Prédiction des annulations de réservations hôtelières (apprentissage profond) · Analyse des réservations', '酒店预订取消预测（深度学习）· 预订分析'],
  brand: ['Reservation Intelligence', 'Analyse des réservations', '预订分析'],
  navigation: ['On this page', 'Sur cette page', '页面导航'],
  languagePicker: ['Language', 'Langue', '语言'],
  navBooking: ['Booking form', 'Réservation', '填写订单'],
  navPrediction: ['Prediction', 'Prédiction', '预测结果'],
  navWorkflow: ['Project workflow', 'Parcours du projet', '项目流程'],
  navModels: ['Model comparison', 'Comparaison des modèles', '模型对比'],
  heroTitle: ['Hotel Booking Cancellation Prediction', 'Prédiction des annulations de réservations hôtelières', '酒店预订取消预测'],
  heroMethod: ['(Deep Learning)', '(apprentissage profond)', '（深度学习）'],
  heroNotebook: ['Open the original analysis notebook', 'Ouvrir le notebook d’analyse original', '查看原版分析 Notebook'],
  heroIntro: ['Estimate the chance that a single hotel reservation will be cancelled, then decide whether to follow up.', 'Estimez la probabilité d’annulation d’une réservation hôtelière pour décider si un suivi est nécessaire.', '预测一笔酒店订单的取消概率，帮助工作人员判断是否需要跟进。'],
  bookingDetails: ['Booking details', 'Détails de la réservation', '订单信息'],
  reset: ['Reset sample', 'Rétablir l’exemple', '恢复示例'],
  formHint: ['Use the sample or edit its details. This model runs in your browser.', 'Utilisez l’exemple ou modifiez les détails. Le modèle s’exécute dans votre navigateur.', '可以直接使用示例，也可以修改订单信息。模型在浏览器中运行。'],
  moreDetails: ['More booking details', 'Autres détails de la réservation', '更多订单信息'],
  predict: ['Predict cancellation', 'Estimer le risque d’annulation', '预测取消概率'],
  predicting: ['Predicting…', 'Estimation en cours…', '正在预测…'],
  probabilityTitle: ['Cancellation probability', 'Probabilité d’annulation', '取消概率'],
  initialDescription: ['Submit the booking to see its estimated risk.', 'Soumettez la réservation pour connaître son risque d’annulation.', '提交订单信息后，就能看到预计取消概率。'],
  updatedDescription: ['Submit the updated booking to see its estimated risk.', 'Soumettez les détails modifiés pour obtenir une nouvelle estimation.', '订单信息已修改，请重新预测。'],
  busyDescription: ['The model is scoring this booking.', 'Le modèle évalue cette réservation.', '模型正在评估这笔订单。'],
  scoreDescription: ['Estimated chance this reservation will be cancelled.', 'Probabilité estimée que cette réservation soit annulée.', '这是模型估计的该笔订单被取消的可能性。'],
  cutoffDescription: ['Rounded to one decimal. Staff action uses the full probability.', 'Valeur arrondie à une décimale. Le suivi dépend de la probabilité avant arrondissement.', '显示值保留一位小数。是否跟进取决于四舍五入前的概率。'],
  failedDescription: ['The model could not score this booking.', 'Le modèle n’a pas pu évaluer cette réservation.', '本次未能生成预测结果。'],
  scaleZero: ['0%', '0 %', '0%'], thresholdLabel: ['45% threshold', 'Seuil de 45 %', '45% 跟进阈值'], scaleFull: ['100%', '100 %', '100%'],
  staffAction: ['Staff action', 'Suivi à prévoir', '跟进建议'],
  awaiting: ['Awaiting prediction', 'En attente de prédiction', '等待预测'],
  calculating: ['Calculating…', 'Calcul en cours…', '正在计算…'],
  rule: ['Flag for follow-up when the estimated risk is above 45%.', 'Un suivi est recommandé si le risque estimé dépasse 45 %.', '预计取消概率超过 45% 时，建议工作人员跟进。'],
  followUp: ['Follow-up recommended', 'Suivi recommandé', '建议跟进'],
  noFollowUp: ['No follow-up required', 'Aucun suivi nécessaire', '无需跟进'],
  scoredBooking: ['Scored booking', 'Réservation évaluée', '本次评估的订单'],
  predictionDetails: ['Prediction details', 'Détails de la prédiction', '预测详情'],
  modelVersion: ['Model version', 'Version du modèle', '模型版本'],
  scoring: ['Scoring', 'Lieu du calcul', '计算位置'],
  inBrowser: ['In your browser', 'Dans votre navigateur', '当前浏览器'],
  unavailable: ['Unavailable', 'Indisponible', '暂无'],
  sampleError: ['Could not load the sample booking. Reload the page to try again.', 'Impossible de charger l’exemple. Rechargez la page pour réessayer.', '示例订单加载失败，请刷新页面重试。'],
  modelError: ['Could not load the prediction model. Check your connection and try again.', 'Impossible de charger le modèle. Vérifiez votre connexion et réessayez.', '预测模型加载失败，请检查网络连接后重试。'],
  invalidPrediction: ['The model returned an invalid prediction. Please try again.', 'La prédiction reçue est invalide. Veuillez réessayer.', '模型返回的预测值无效，请重试。'],
  invalidDate: ['Please enter a valid arrival date.', 'Veuillez saisir une date d’arrivée valide.', '请输入有效的入住日期。'],
  noGuests: ['A booking must have at least one guest.', 'La réservation doit compter au moins une personne.', '每笔订单至少需要一名住客。'],
  required: ['Enter a value for {field}.', 'Veuillez remplir le champ « {field} ».', '请填写“{field}”。'],
  number: ['Enter a valid number for {field}.', 'Saisissez un nombre valide pour « {field} ».', '请为“{field}”输入有效数值。'],
  integer: ['Enter a whole number for {field}.', 'Saisissez un nombre entier pour « {field} ».', '请为“{field}”输入整数。'],
  min: ['{field} must be at least {limit}.', 'La valeur du champ « {field} » doit être égale ou supérieure à {limit}.', '“{field}”不能小于 {limit}。'],
  max: ['{field} must be at most {limit}.', 'La valeur du champ « {field} » doit être égale ou inférieure à {limit}.', '“{field}”不能超过 {limit}。'],
  option: ['Choose a valid option for {field}.', 'Choisissez une option valide pour « {field} ».', '请为“{field}”选择有效选项。'],
  tooLong: ['{field} is too long.', 'La saisie est trop longue pour « {field} ».', '“{field}”的输入内容过长。'],
  Reservation: ['Reservation', 'Réservation', '住宿信息'],
  Guests: ['Guests', 'Clientèle', '住客信息'],
  'Booking channel': ['Booking channel', 'Canal de réservation', '预订渠道'],
  hotel: ['Hotel type', 'Type d’hôtel', '酒店类型'],
  lead_time: ['Days before arrival', 'Jours entre réservation et arrivée', '提前预订天数'],
  arrival_date_year: ['Arrival year', 'Année d’arrivée', '入住年份'],
  arrival_date_month: ['Arrival month', 'Mois d’arrivée', '入住月份'],
  arrival_date_day_of_month: ['Arrival day', 'Jour d’arrivée', '入住日'],
  stays_in_weekend_nights: ['Weekend nights', 'Nuits de fin de semaine', '周末晚数'],
  stays_in_week_nights: ['Weekday nights', 'Nuits en semaine', '工作日晚数'],
  reserved_room_type: ['Reserved room type (code)', 'Type de chambre réservé (code)', '预订房型代码'],
  adr: ['Average nightly rate (€)', 'Tarif moyen par nuit (€)', '平均每晚房价（欧元）'],
  adults: ['Adults', 'Adultes', '成人数'],
  children: ['Children (optional)', 'Enfants (facultatif)', '儿童数（选填）'],
  babies: ['Babies', 'Bébés', '婴儿数'],
  country: ['Country code (optional)', 'Code du pays (facultatif)', '国家代码（选填）'],
  is_repeated_guest: ['Returning guest', 'Client ayant déjà séjourné', '是否为回头客'],
  previous_cancellations: ['Previous cancellations', 'Annulations antérieures', '历史取消次数'],
  previous_bookings_not_canceled: ['Previous bookings kept', 'Réservations antérieures maintenues', '历史未取消订单数'],
  meal: ['Meal plan', 'Formule de repas', '餐饮方案'],
  market_segment: ['Market segment', 'Segment de clientèle', '客源渠道'],
  deposit_type: ['Deposit type', 'Type de dépôt', '订金类型'],
  agent: ['Agent ID (optional)', 'Identifiant de l’agence (facultatif)', '代理商编号（选填）'],
  company: ['Company ID (optional)', 'Identifiant de l’entreprise (facultatif)', '公司编号（选填）'],
  customer_type: ['Customer type', 'Type de clientèle', '客户类型'],
};

const categories = {
  hotel: {
    'Resort Hotel': ['Resort hotel', 'Hôtel de villégiature', '度假酒店'],
    'City Hotel': ['City hotel', 'Hôtel urbain', '城市酒店'],
  },
  is_repeated_guest: { '0': ['No', 'Non', '否'], '1': ['Yes', 'Oui', '是'] },
  meal: {
    BB: ['Breakfast (BB)', 'Petit-déjeuner (BB)', '含早餐（BB）'],
    HB: ['Half board (HB)', 'Demi-pension (HB)', '早晚餐（HB）'],
    FB: ['Full board (FB)', 'Pension complète (FB)', '全餐（FB）'],
    SC: ['No meals (SC)', 'Sans repas (SC)', '不含餐（SC）'],
    Undefined: ['Unspecified', 'Non précisé', '未注明'],
  },
  market_segment: {
    Direct: ['Direct', 'Réservation directe', '直接预订'], Groups: ['Groups', 'Groupes', '团体'],
    Corporate: ['Corporate', 'Entreprises', '企业客户'], Aviation: ['Aviation', 'Compagnies aériennes', '航空公司'],
    Complementary: ['Complimentary', 'Séjour offert', '赠送住宿'],
    'Offline TA/TO': ['Offline travel agency / tour operator', 'Agence de voyages ou voyagiste hors ligne', '线下旅行社或旅游运营商'],
    'Online TA': ['Online travel agency', 'Agence de voyages en ligne', '在线旅行社'],
    Undefined: ['Unspecified', 'Non précisé', '未注明'],
  },
  deposit_type: {
    'No Deposit': ['No deposit', 'Sans dépôt', '无订金'],
    'Non Refund': ['Non-refundable', 'Non remboursable', '不可退款'],
    Refundable: ['Refundable', 'Remboursable', '可退款'],
  },
  customer_type: {
    Transient: ['Individual booking', 'Réservation individuelle', '独立散客'],
    'Transient-Party': ['Individual booking linked to another', 'Réservation individuelle liée à une autre', '与其他订单关联的散客'],
    Group: ['Group', 'Groupe', '团体'], Contract: ['Contract', 'Sous contrat', '协议客户'],
  },
};

function localized(row, lang) {
  return row?.[languages.indexOf(lang)];
}

export function translate(lang, key, values = {}) {
  const value = Object.hasOwn(copy, key) ? localized(copy[key], lang) : undefined;
  return value?.replace(/\{(\w+)\}/g, (_, token) => values[token] ?? '');
}

export function optionValues(key) {
  return Object.keys(categories[key] ?? {});
}

export function optionLabel(lang, key, value) {
  if (key === 'arrival_date_month') {
    const index = months.indexOf(value);
    if (index >= 0) return new Intl.DateTimeFormat(locales[lang], { month: 'long', timeZone: 'UTC' }).format(Date.UTC(2000, index, 1));
  }
  const options = categories[key];
  return options && Object.hasOwn(options, value) ? localized(options[value], lang) : value;
}

export function canonicalValue(lang, key, display) {
  const text = String(display ?? '').trim();
  return optionValues(key).find(value => optionLabel(lang, key, value) === text) ?? text;
}

export function riskPercent(lang, value) {
  return new Intl.NumberFormat(locales[lang], { style: 'percent', minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(value);
}

export function summarizeBooking(lang, booking) {
  const guests = booking.adults + (booking.children ?? 0) + booking.babies;
  const nights = booking.stays_in_week_nights + booking.stays_in_weekend_nights;
  const date = new Date(0);
  date.setUTCFullYear(booking.arrival_date_year, months.indexOf(booking.arrival_date_month), booking.arrival_date_day_of_month);
  const arrival = new Intl.DateTimeFormat(locales[lang], { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(date);
  const units = {
    en: [guests + (guests === 1 ? ' guest' : ' guests'), nights + (nights === 1 ? ' night' : ' nights')],
    fr: [guests + (guests > 1 ? ' personnes' : ' personne'), nights + (nights > 1 ? ' nuits' : ' nuit')],
    zh: [guests + ' 位住客', nights + ' 晚'],
  };
  return [optionLabel(lang, 'hotel', booking.hotel), arrival, ...units[lang]].join(' · ');
}
