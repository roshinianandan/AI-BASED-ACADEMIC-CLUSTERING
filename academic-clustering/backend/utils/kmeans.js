/**
 * K-Means Clustering Algorithm
 * Clusters students into 3 groups (A, B, C) based on:
 * - CGPA (normalized 0-10)
 * - Attendance (normalized 0-100)
 * - Internal Marks (normalized 0-100)
 * - Backlogs (inverted, so 0 backlogs = high score)
 */

// Normalize a value between 0 and 1
function normalize(value, min, max) {
  if (max === min) return 0;
  return (value - min) / (max - min);
}

// Euclidean distance between two points
function euclideanDistance(a, b) {
  return Math.sqrt(
    Math.pow(a.cgpa - b.cgpa, 2) +
    Math.pow(a.attendance - b.attendance, 2) +
    Math.pow(a.internal - b.internal, 2) +
    Math.pow(a.backlogs - b.backlogs, 2)
  );
}

// Calculate centroid (mean) of a cluster
function calculateCentroid(points) {
  if (points.length === 0) return null;
  return {
    cgpa: points.reduce((s, p) => s + p.cgpa, 0) / points.length,
    attendance: points.reduce((s, p) => s + p.attendance, 0) / points.length,
    internal: points.reduce((s, p) => s + p.internal, 0) / points.length,
    backlogs: points.reduce((s, p) => s + p.backlogs, 0) / points.length,
  };
}

// Check if centroids have converged
function hasConverged(oldCentroids, newCentroids, tolerance = 0.0001) {
  return oldCentroids.every((old, i) =>
    euclideanDistance(old, newCentroids[i]) < tolerance
  );
}

/**
 * Main K-Means function
 * @param {Array} students - Array of student record objects
 * @param {number} k - Number of clusters (default 3)
 * @param {number} maxIterations - Max iterations (default 100)
 * @returns {Array} students with cluster assignments
 */
function kMeansClustering(students, k = 3, maxIterations = 100) {
  if (!students || students.length === 0) return [];

  // If fewer students than clusters, use rule-based fallback
  if (students.length < k) {
    return students.map(s => ({
      ...s,
      cluster: ruleBasedCluster(s),
      kmeansCluster: ruleBasedCluster(s)
    }));
  }

  // Step 1: Normalize features
  const cgpaValues = students.map(s => s.cgpa);
  const attendanceValues = students.map(s => s.attendance);
  const internalValues = students.map(s => s.internalMarks);
  const backlogValues = students.map(s => s.backlogs);

  const ranges = {
    cgpa: { min: Math.min(...cgpaValues), max: Math.max(...cgpaValues) },
    attendance: { min: Math.min(...attendanceValues), max: Math.max(...attendanceValues) },
    internal: { min: Math.min(...internalValues), max: Math.max(...internalValues) },
    backlogs: { min: Math.min(...backlogValues), max: Math.max(...backlogValues) },
  };

  // Normalize data points (invert backlogs so 0 = best = 1.0)
  const normalizedPoints = students.map((s, idx) => ({
    idx,
    cgpa: normalize(s.cgpa, ranges.cgpa.min, ranges.cgpa.max),
    attendance: normalize(s.attendance, ranges.attendance.min, ranges.attendance.max),
    internal: normalize(s.internalMarks, ranges.internal.min, ranges.internal.max),
    backlogs: 1 - normalize(s.backlogs, ranges.backlogs.min, ranges.backlogs.max), // inverted
  }));

  // Step 2: Smart initialization — pick initial centroids spread across performance range
  // Sort by composite score and pick evenly spaced initial centroids
  const compositeScore = p => (p.cgpa + p.attendance + p.internal + p.backlogs) / 4;
  const sorted = [...normalizedPoints].sort((a, b) => compositeScore(b) - compositeScore(a));

  const step = Math.floor(sorted.length / k);
  let centroids = [
    { ...sorted[0] },                        // high performer
    { ...sorted[Math.floor(step * 1.5)] },   // medium performer
    { ...sorted[sorted.length - 1] },         // low performer
  ];

  let assignments = new Array(normalizedPoints.length).fill(0);
  let iterations = 0;

  // Step 3: Iterate K-Means
  while (iterations < maxIterations) {
    // Assign each point to nearest centroid
    const newAssignments = normalizedPoints.map(point => {
      let minDist = Infinity;
      let nearestCluster = 0;
      centroids.forEach((centroid, ci) => {
        const dist = euclideanDistance(point, centroid);
        if (dist < minDist) {
          minDist = dist;
          nearestCluster = ci;
        }
      });
      return nearestCluster;
    });

    // Calculate new centroids
    const newCentroids = Array.from({ length: k }, (_, ci) => {
      const clusterPoints = normalizedPoints.filter((_, i) => newAssignments[i] === ci);
      if (clusterPoints.length === 0) return centroids[ci]; // keep old centroid if empty
      return calculateCentroid(clusterPoints);
    });

    // Check convergence
    if (hasConverged(centroids, newCentroids)) {
      assignments = newAssignments;
      break;
    }

    centroids = newCentroids;
    assignments = newAssignments;
    iterations++;
  }

  // Step 4: Map cluster indices (0,1,2) to labels (A,B,C)
  // Determine which cluster index = best performance by avg composite score
  const clusterScores = Array.from({ length: k }, (_, ci) => {
    const clusterPoints = normalizedPoints.filter((_, i) => assignments[i] === ci);
    if (clusterPoints.length === 0) return { ci, score: 0 };
    const avg = clusterPoints.reduce((s, p) => s + compositeScore(p), 0) / clusterPoints.length;
    return { ci, score: avg };
  });

  // Sort clusters by score descending: highest score = A, mid = B, lowest = C
  clusterScores.sort((a, b) => b.score - a.score);
  const clusterLabels = ['A', 'B', 'C'];
  const clusterMap = {};
  clusterScores.forEach((c, rank) => {
    clusterMap[c.ci] = clusterLabels[rank];
  });

  // Step 5: Apply results back to students
  return students.map((student, idx) => {
    const kmeansCluster = clusterMap[assignments[idx]];
    // Also compute rule-based for comparison
    const ruleCluster = ruleBasedCluster(student);
    return {
      ...student,
      kmeansCluster,
      ruleCluster,
      cluster: kmeansCluster, // use k-means as primary
      clusterLabel: getClusterLabel(kmeansCluster),
      suggestions: generateSuggestions({ ...student, cluster: kmeansCluster }),
      kmeansMetadata: {
        normalizedScore: compositeScore(normalizedPoints[idx]).toFixed(3),
        iterations,
        centroidCount: k
      }
    };
  });
}

function ruleBasedCluster(student) {
  const { cgpa, attendance, internalMarks, backlogs } = student;
  if (cgpa >= 8 && attendance >= 75 && internalMarks >= 70 && backlogs === 0) return 'A';
  if (cgpa >= 6.5 && attendance >= 65 && backlogs <= 1) return 'B';
  return 'C';
}

function getClusterLabel(cluster) {
  return { A: 'High Performer', B: 'Medium Performer', C: 'Low Performer' }[cluster] || 'Low Performer';
}

function generateSuggestions(data) {
  const suggestions = [];
  const { cgpa, attendance, internalMarks, backlogs, cluster } = data;

  if (attendance < 75) suggestions.push('⚠️ Attendance below 75%. Attend all classes regularly to avoid shortage issues.');
  else if (attendance < 85) suggestions.push('📈 Good attendance! Aim for 90%+ to build a strong academic foundation.');
  else suggestions.push('🌟 Excellent attendance! Keep maintaining this consistency.');

  if (cgpa < 6.5) suggestions.push('📚 CGPA needs improvement. Focus on core concepts and seek faculty guidance during office hours.');
  else if (cgpa < 8) suggestions.push('💡 Good CGPA! Target 8.0+ to reach the High Performer cluster.');
  else suggestions.push('🏆 Outstanding CGPA! Keep up the excellent academic performance.');

  if (internalMarks < 60) suggestions.push('📝 Low internal marks. Complete all assignments and prepare thoroughly for internals.');
  else if (internalMarks < 70) suggestions.push('✏️ Score 70+ in internals to strengthen your performance cluster.');
  else suggestions.push('✅ Great internal marks! Continue your consistent preparation strategy.');

  if (backlogs > 0) suggestions.push(`🔴 ${backlogs} backlog(s) detected. Clear them immediately — they significantly affect your cluster ranking.`);
  else suggestions.push('✔️ No backlogs! Excellent academic discipline. Maintain this clean record.');

  if (cluster === 'A') suggestions.push('🎯 K-Means places you in the High Performer cluster! Apply for research projects and leadership roles.');
  else if (cluster === 'B') suggestions.push('🚀 K-Means places you in the Medium Performer cluster. Focus on CGPA and clearing backlogs to reach Cluster A.');
  else suggestions.push('💪 K-Means places you in the Low Performer cluster. Create a study plan and seek mentorship to improve.');

  return suggestions;
}

module.exports = { kMeansClustering, ruleBasedCluster, getClusterLabel, generateSuggestions };
