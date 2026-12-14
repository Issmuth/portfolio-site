import { SoundProvider } from "@/lib/sound";
import { Nav } from "@/components/Nav";
import { Hero } from "@/components/Hero";
import { Tickets } from "@/components/Tickets";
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
        <Tickets />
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
