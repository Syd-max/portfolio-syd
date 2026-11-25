import { PortraitHero } from '@/components/portrait-hero';
import { WorkingToolkit } from '@/components/working-toolkit';
export default function Home() {
  return (
    <main id="main" className="portrait-home">
      <PortraitHero />
      <div className="home-transition" aria-hidden="true" />
      <div className="home-content">
        <WorkingToolkit />
      </div>
    </main>
  );
}
