/* The downloadable file, Firebase backup and Drive mirror share this builder.
   Only learning records are copied; never copy the app settings object. */
(function(root){
'use strict';
function counts(attempts,science=false){
 const sampled=attempts.filter(a=>!a.skipped && a.kind!=='custom');
 const independent=a=>!!(a.correct&&a.firstCorrect&&(science?!a.helped&&!a.guess&&!a.repeated:!a.hints&&!a.model&&!a.revealed&&a.confidence!=='guess'));
 const latest=Math.max(0,...sampled.map(a=>Number(a.at)||0));
 return {recorded:attempts.length,sampled:sampled.length,correct:sampled.filter(a=>a.correct).length,
  independentCorrect:sampled.filter(independent).length,
  ...(science?{reasoningChecksCorrect:sampled.filter(a=>a.concept?.correct).length,newUnassistedReasoningChecks:sampled.filter(a=>a.conceptIndependent).length,repeatedQuestions:sampled.filter(a=>a.repeated).length,explanationsAutomaticallyGraded:false}:{}),
  assessmentRecords:sampled.filter(a=>science?a.assessment:a.kind==='diagnostic').length,
  latestAttempt:latest?new Date(latest).toISOString():null};
}
function build(state,version){
 if(root.MochiLearningGoalsUI)root.MochiLearningGoalsUI.capture(false);
 if(root.MochiEntranceUI)root.MochiEntranceUI.capture(false);
 if(root.MochiSciencePathUI)root.MochiSciencePathUI.capture(false);
 if(root.MochiPlanUI)root.MochiPlanUI.flush();
 const data=root.MochiLearning.backup(root.MochiLearning.init(state));
 if(root.MochiScience&&state.science)data.science=root.MochiScience.validate(state.science);
 // Supply question text for recorded Science items so a review need not guess from an ID.
 const used=new Set((data.science?.attempts||[]).map(a=>a.item));
 data.scienceQuestions=(root.MochiScience?.items||[]).filter(q=>used.has(q.id)).map(q=>({id:q.id,prompt:q.prompt,choices:[...q.choices]}));
 if(root.MochiCourse&&state.course){data.course=root.MochiCourse.validate(state.course);data.courseReview=root.MochiCourse.report(data.course);const ids=new Set(data.course.attempts.map(a=>a.question));data.courseQuestions=root.MochiCourse.data.questions.filter(q=>ids.has(q.id));}
 if(root.MochiCatFriends)data.catFriends=root.MochiCatFriends.validate(root.MochiCatFriends.sync(state));
 if(root.MochiEntrance&&state.entrance){data.entrance=root.MochiEntrance.exportData(state.entrance);data.entranceReview=root.MochiEntrance.report(data.entrance);}
 if(root.MochiSciencePath&&state.sciencePath){data.sciencePath=root.MochiSciencePath.exportData(state.sciencePath);data.sciencePathReview=root.MochiSciencePath.report(data.sciencePath);}
 if(root.MochiQuestRewards&&state.questRewards)data.questRewards=root.MochiQuestRewards.validate(state.questRewards);
 if(root.MochiNMOS&&state.nmos){
  data.nmos=root.MochiNMOS.validate(state.nmos);
  data.nmosReview={paper:'NMOS 2024',questionNumbers:'Entry indexes are zero-based; report numbers start at 1.',runs:data.nmos.runs.map(root.MochiNMOS.report)};
 }
 if(root.MochiSMO&&state.smo){
  data.smo=root.MochiSMO.validate(state.smo);
  data.smoReview={paper:'SMO Junior 2026 · Round 1',questionNumbers:'Entries start at 0; reports start at 1. For Q1–5, answers 1–5 mean A–E.',runs:data.smo.runs.map(root.MochiSMO.report)};
 }
 if(root.MochiOlympiad&&state.olympiad){
  data.olympiad=root.MochiOlympiad.validate(state.olympiad);
  data.olympiadReview=root.MochiOlympiad.summary(data.olympiad);
 }
 if(root.MochiContest&&state.contest){data.contest=root.MochiContest.exportData(state.contest);data.contestReview=root.MochiContest.report(data.contest);}
 if(root.MochiLearningGoals&&state.learningGoals){data.learningGoals=root.MochiLearningGoals.validate(state.learningGoals);data.learningGoalsReview=root.MochiLearningGoals.summary(state);}
 if(root.FamilyChinese)data.chinese=root.FamilyChinese.report();
 data.source={appVersion:version||'unknown',student:'Euna',timeZone:Intl.DateTimeFormat().resolvedOptions().timeZone||'unknown'};
 if(root.MochiPlanner){data.planner=root.MochiPlanner.validate(root.MochiPlanner.init(state));data.learningPlanReview=root.MochiPlanner.report(state);}
 if(root.MochiNightlyPlan)data.nightlyPlanReview=root.MochiNightlyPlan.report();
 data.review={schema:1,maths:{...counts(data.learning.attempts),followUps:root.MochiRepair?.pending(data.learning).map(p=>({key:p.key,label:p.label,stage:p.stage,due:p.due,ready:p.ready}))||[]},science:counts(data.science?.attempts||[],true),
  limits:['Practice and diagnostic samples are not calibrated exam scores or percentiles.',
   'Separate independent answers from retries, hints, revealed solutions and guesses.',
   'Read the recorded plan, reasoning revisions, working and science explanation before inferring a misconception.',
   'Recorded seconds may include idle or minimised time; they are not a reliable speed benchmark.',
   'Use the export timestamp and latest attempt dates to check freshness. Empty records do not establish a weakness.',
   'Science choices and structured reasoning checks are separate; free-text and ink explanations are not automatically graded. Repeated items are familiar practice.',
   'Current unsent drafts are not completed assessments. Older backups may lack some reasoning fields.']};
 data.review.limits.push('Learning reward points record parent-reviewed completion habits, not independent mastery. Recorded cash settlement is a parent entry, not a verified transfer. Missing optional learningGoals data does not prove missed work.');
 return data;
}
root.MochiReview={build,counts};
if(typeof module!=='undefined'&&module.exports)module.exports=root.MochiReview;
})(typeof window!=='undefined'?window:globalThis);
