import CaseStudyView from '@/components/caseStudy/CaseStudyView';
import { TRAKAM_CASE_STUDY as cs } from '@/content/builtInCaseStudies';

// Trakam's content lives in builtInCaseStudies.ts, in the same shape the admin uses.
const TrakamProject = () => (
  <CaseStudyView
    slug={cs.slug}
    title={cs.title}
    lead={cs.lead}
    seoTitle={cs.seoTitle}
    seoDescription={cs.seoDescription}
    body={cs.body}
  />
);

export default TrakamProject;
