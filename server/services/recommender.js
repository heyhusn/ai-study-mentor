import { getDb } from '../data/store.js';

export function normalizeToFourScale({ cgpa, percentage }) {
  if (cgpa && Number(cgpa) > 0) return Math.min(4.0, Number(cgpa));
  if (percentage && Number(percentage) > 0) {
    return Math.min(4.0, Math.max(1.5, Number(((Number(percentage) / 100) * 4.0).toFixed(2))));
  }
  return 3.0;
}

export function computeRecommendations({
  cgpa = 3.45,
  percentage = 81,
  ielts = 7.0,
  budgetPkrLakhs = 95,
  destination = 'All',
  weights = { academic: 35, budget: 25, english: 20, ranking: 20 },
}) {
  const db = getDb();
  const normCgpa = normalizeToFourScale({ cgpa, percentage });
  const totalW = weights.academic + weights.budget + weights.english + weights.ranking || 100;

  const list = db.universities
    .filter((u) => destination === 'All' || u.country === destination)
    .map((u) => {
      const cgpaDelta = normCgpa - u.minCgpa;
      const ieltsDelta = Number(ielts) - u.minIelts;
      const budgetDelta = Number(budgetPkrLakhs) - u.tuitionAnnualPkrLakhs;

      const eligible = cgpaDelta >= -0.05 && ieltsDelta >= 0;

      const academicScore = Math.max(0, Math.min(100, 65 + cgpaDelta * 55));
      const englishScore = Math.max(0, Math.min(100, 70 + ieltsDelta * 25));
      const budgetScore = Math.max(0, Math.min(100, budgetDelta >= 0 ? 92 : 92 + budgetDelta * 1.4));
      const rankingScore = Math.max(20, Math.min(100, 105 - u.qsRank * 0.18));

      const mcdmScore = Math.round(
        (academicScore * weights.academic +
          budgetScore * weights.budget +
          englishScore * weights.english +
          rankingScore * weights.ranking) /
          totalW
      );

      let tier = 'Target';
      if (!eligible) {
        tier = 'Ineligible';
      } else if (cgpaDelta >= 0.3 && ieltsDelta >= 0.5 && budgetDelta >= -5) {
        tier = 'Safe';
      } else if (cgpaDelta < 0.12 || budgetDelta < -15 || u.qsRank <= 40) {
        tier = 'Reach';
      }

      const evidence = [
        `Academic: Your ${normCgpa.toFixed(2)}/4.0 vs min ${u.minCgpa} (${cgpaDelta >= 0 ? '+' : ''}${cgpaDelta.toFixed(2)})`,
        `English: Your IELTS ${ielts} vs min ${u.minIelts} (${ieltsDelta >= 0 ? 'Meets' : 'Below'} requirement)`,
        `Budget: Tuition ~PKR ${u.tuitionAnnualPkrLakhs}L vs your PKR ${budgetPkrLakhs}L/yr`,
      ];

      return {
        ...u,
        mcdmScore,
        tier,
        eligible,
        evidence,
        breakdown: {
          academic: Math.round(academicScore),
          budget: Math.round(budgetScore),
          english: Math.round(englishScore),
          ranking: Math.round(rankingScore),
        },
      };
    })
    .sort((a, b) => b.mcdmScore - a.mcdmScore);

  return { normalizedCgpa: normCgpa, recommendations: list };
}
