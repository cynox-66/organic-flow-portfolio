import { useLenis } from "@/hooks/useLenis";
import HeroSection from "@/components/portfolio/HeroSection";
import WaveDivider from "@/components/portfolio/WaveDivider";
import AboutSection from "@/components/portfolio/AboutSection";
import ProjectsSection from "@/components/portfolio/ProjectsSection";
import SkillsSection from "@/components/portfolio/SkillsSection";
import ContactSection from "@/components/portfolio/ContactSection";

const Index = () => {
  useLenis();

  return (
    <main className="bg-background overflow-x-hidden">
      <HeroSection />
      <WaveDivider
        fillTop="hsl(40, 33%, 97%)"
        fillBottom="hsl(30, 60%, 95%)"
      />
      <AboutSection />
      <WaveDivider
        fillTop="hsl(45, 70%, 93%)"
        fillBottom="hsl(40, 33%, 97%)"
      />
      <ProjectsSection />
      <WaveDivider
        fillTop="hsl(40, 33%, 97%)"
        fillBottom="hsl(40, 33%, 97%)"
      />
      <SkillsSection />
      <WaveDivider
        fillTop="hsl(40, 33%, 97%)"
        fillBottom="hsl(0, 80%, 90%)"
      />
      <ContactSection />
    </main>
  );
};

export default Index;
