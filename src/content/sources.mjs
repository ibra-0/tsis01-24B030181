const archiveRevision = 'a6896e53227e0f14b964ec5bd5c1128538a253f1';
const archive = 'https://github.com/ibra-0/soup-kernel-challenge';

export const benchmark = {
  time: { before: 106.97, after: 73.11, max: 120, digits: 2, unit: 's' },
  memory: { before: 11970, after: 4984, max: 12000, digits: 0, unit: 'MiB' },
  loss: { before: 2.04943, after: 2.04960, digits: 5 },
  checksPassed: 10,
  checksTotal: 10,
  regressionsPassed: 79,
  regressionWarnings: 14,
  kernelShare: 7.9,
  kernelThreshold: 5,
};

export const links = {
  demo: 'https://www.youtube.com/watch?v=nbZ9OvQMjqo',
  judging: 'https://github.com/BAITC-Hacks/hack-ff493e7a-underdog-fc',
  code: `${archive}/tree/${archiveRevision}`,
  results: `${archive}/blob/${archiveRevision}/results/result.json`,
  checks: `${archive}/blob/${archiveRevision}/results/checks.json`,
  event: 'https://www.gov.kz/org/maidd/press/news/details/1338720?lang=ru',
  football: 'https://github.com/ibra-0/Web_dev_project/tree/main/Football-manager',
  rental: 'https://github.com/ibra-0/car_rental_smart_platform',
  imdb: 'https://github.com/ibra-0/imdb-sentiment-analysis',
  GitHub: 'https://github.com/ibra-0/',
  LinkedIn: 'https://www.linkedin.com/in/ibrakhim-razyyev-ab0726360',
  Telegram: 'https://t.me/neibraa',
};

export const projectVisuals = {
  rental: { file: 'driverent-catalog.webp', width: 900, height: 625 },
  imdb: { file: 'imdb-learning.webp', width: 950, height: 361 },
};

export const stack = ['Python', 'Triton', 'PyTorch', 'Soup', 'Qwen2.5-1.5B-Instruct', 'NVIDIA Tesla T4'];
