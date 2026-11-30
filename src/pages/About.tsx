import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import PageTransition from '@/components/PageTransition';
import PageSEO from '@/components/PageSEO';
import AboutIntro from '@/components/AboutIntro';
import AboutSection from '@/components/About';
import DesignPhilosophy from '@/components/DesignPhilosophy';
import { useTranslation } from 'react-i18next';

const About = () => {
  const { t } = useTranslation();
    return (
    <>
      <Navigation />
      <PageSEO
        title={t('seo.about.title')}
        description={t('seo.about.description')}
        path="/about"
      />
      <PageTransition>
        <div className="min-h-screen">
          <main className="pt-14">
            <AboutIntro />
            <AboutSection />
            <DesignPhilosophy />
          </main>
          <Footer />
        </div>
      </PageTransition>
    </>
  );
};

export default About;
