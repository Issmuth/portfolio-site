import { SoundProvider } from "@/lib/sound";
import { Nav } from "@/components/Nav";
import { Hero } from "@/components/Hero";
import { About } from "@/components/About";
import { Monitor } from "@/components/Monitor";
import { Contact } from "@/components/Contact";
import { site } from "@/lib/content";

export default function Home() {
  return (
    <SoundProvider>
      <Nav />
      <main>
        <div className="wrap"><Hero /></div>
        <Monitor />
        <About />
        <Contact />
      </main>
      <footer className="wrap footer plex">
        <span>{site.name}</span>
        <span>Made in {site.city}</span>
      </footer>
    </SoundProvider>
  );
}
