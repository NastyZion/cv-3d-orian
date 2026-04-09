import { useEffect, useState, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const TOTAL_FRAMES = 217;

function getFrameUrl(index: number): string {
  return `/frames/ezgif-frame-${String(index + 1).padStart(3, '0')}.jpg`;
}

const SplitText = ({ children, className = '' }: { children: string, className?: string }) => {
  return (
    <span className={`inline-block ${className}`}>
      {children.split(' ').map((word, wordIndex) => (
        <span key={wordIndex} className="inline-block whitespace-nowrap mr-[0.3em]">
          {word.split('').map((char, charIndex) => (
            <span key={charIndex} className="split-char inline-block">
              {char}
            </span>
          ))}
        </span>
      ))}
    </span>
  );
};

export default function App() {
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imagesRef = useRef<HTMLImageElement[]>([]);
  const frameIndexRef = useRef({ value: 0 });

  const section1Ref = useRef<HTMLDivElement>(null);
  const section2Ref = useRef<HTMLDivElement>(null);
  const section3Ref = useRef<HTMLDivElement>(null);
  const section4Ref = useRef<HTMLDivElement>(null);
  const shineRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const images: HTMLImageElement[] = [];
    let loaded = 0;
    for (let i = 0; i < TOTAL_FRAMES; i++) {
      const img = new Image();
      img.src = getFrameUrl(i);
      img.onload = () => {
        loaded++;
        setLoadingProgress(Math.round((loaded / TOTAL_FRAMES) * 100));
        if (loaded === TOTAL_FRAMES) setIsLoaded(true);
      };
      img.onerror = () => {
        loaded++;
        if (loaded === TOTAL_FRAMES) setIsLoaded(true);
      };
      images.push(img);
    }
    imagesRef.current = images;
  }, []);

  const drawFrame = (index: number) => {
    const canvas = canvasRef.current;
    if (!canvas || !imagesRef.current[index]) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = imagesRef.current[index];
    const scale = Math.max(canvas.width / img.naturalWidth, canvas.height / img.naturalHeight);
    const sw = img.naturalWidth * scale;
    const sh = img.naturalHeight * scale;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, (canvas.width - sw) / 2, (canvas.height - sh) / 2, sw, sh);
  };

  useEffect(() => {
    if (!isLoaded) return;
    const resize = () => {
      if (canvasRef.current) {
        canvasRef.current.width = window.innerWidth;
        canvasRef.current.height = window.innerHeight;
        drawFrame(frameIndexRef.current.value);
      }
    };
    window.addEventListener('resize', resize);
    resize();
    return () => window.removeEventListener('resize', resize);
  }, [isLoaded]);

  useEffect(() => {
    if (!isLoaded) return;

    // Initial draw
    drawFrame(0);

    const videoST = ScrollTrigger.create({
      trigger: '#scroll-container',
      start: 'top top',
      end: 'bottom bottom',
      scrub: 2,
      onUpdate: (self) => {
        const index = Math.round(self.progress * (TOTAL_FRAMES - 1));
        if (index !== frameIndexRef.current.value) {
          frameIndexRef.current.value = index;
          drawFrame(index);
        }
      },
    });

    [section1Ref, section2Ref, section3Ref].forEach((ref) => {
      if (!ref.current) return;
      const card = ref.current.querySelector('.glass-card');
      const chars = ref.current.querySelectorAll('.split-char');

      if (card) {
        gsap.fromTo(card, { opacity: 0, y: 40 }, {
          opacity: 1, y: 0, scrollTrigger: {
            trigger: ref.current, start: 'top 75%', toggleActions: 'play none none reverse'
          }
        });
      }

      if (chars.length > 0) {
        gsap.fromTo(chars, { y: 20, opacity: 0 }, {
          y: 0, opacity: 1,
          stagger: 0.015,
          ease: 'back.out(1.7)',
          scrollTrigger: {
            trigger: ref.current,
            start: 'top 75%',
            toggleActions: 'play none none reverse'
          }
        });
      }
    });

    // Section 4 Pin Logic
    let finalPin: ScrollTrigger | null = null;
    if (section4Ref.current) {
      const finalCard = section4Ref.current.querySelector('.glass-card');
      const finalChars = section4Ref.current.querySelectorAll('.split-char');

      finalPin = ScrollTrigger.create({
        trigger: section4Ref.current,
        start: "center center",
        end: "+=2000",
        pin: true,
        pinSpacing: true,
      });

      gsap.fromTo([finalCard, finalChars],
        { opacity: 0, y: 150 },
        {
          opacity: 1,
          y: 0,
          stagger: 0.08,
          ease: "back.out(0.7)",
          scrollTrigger: {
            trigger: section4Ref.current,
            start: "top 95%",
            end: "top 40%",
            scrub: 3,
          }
        }
      );
    }

    const handleMouseMove = (e: MouseEvent) => {
      const { clientX, clientY } = e;
      const centerX = window.innerWidth / 2;
      const centerY = window.innerHeight / 2;

      const moveX = (clientX - centerX) * 0.015;
      const moveY = (clientY - centerY) * 0.015;
      const rotateX = (centerY - clientY) * 0.02;
      const rotateY = (clientX - centerX) * 0.02;

      const distance = Math.sqrt(Math.pow(clientX - centerX, 2) + Math.pow(clientY - centerY, 2));
      const maxDistance = Math.sqrt(Math.pow(centerX, 2) + Math.pow(centerY, 2));
      const scale = 1.03 - (distance / maxDistance) * 0.03;

      // Utilisation d'un objet de config typé de manière flexible pour éviter les erreurs TS sur rotateX
      const config: any = {
        x: moveX,
        y: moveY,
        rotateX: rotateX,
        rotateY: rotateY,
        scale: scale,
        transformPerspective: 1000,
        duration: 0.8,
        ease: 'power2.out'
      };

      gsap.to('.glass-card', config);

      if (shineRef.current && section1Ref.current) {
        const rect = section1Ref.current.getBoundingClientRect();
        gsap.to(shineRef.current, {
          background: `radial-gradient(circle 350px at ${clientX - rect.left}px ${clientY - rect.top}px, rgba(255,255,255,0.12), transparent 80%)`,
          duration: 0.2
        });
      }
    };

    window.addEventListener('mousemove', handleMouseMove);

    return () => {
      videoST.kill();
      if (finalPin) finalPin.kill();
      ScrollTrigger.getAll().forEach(t => t.kill());
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, [isLoaded]);

  if (!isLoaded) {
    return (
      <div className="fixed inset-0 bg-black flex flex-col items-center justify-center z-50">
        <p className="text-white text-4xl font-light tracking-widest mb-6">{loadingProgress}%</p>
        <div className="w-48 h-px bg-white/20 relative overflow-hidden">
          <div className="h-full bg-white" style={{ width: `${loadingProgress}%` }} />
        </div>
      </div>
    );
  }

  return (
    <main className="bg-black min-h-screen text-white relative w-full overflow-x-hidden" translate="no">
      <canvas ref={canvasRef} className="fixed inset-0 w-full h-full z-0 pointer-events-none" />

      <div id="scroll-container" className="relative z-10 w-full">

        <section ref={section1Ref} className="h-screen flex items-center justify-center px-6">
          <div className="glass-card relative overflow-hidden bg-white/5 backdrop-blur-lg border border-white/10 rounded-2xl p-10 text-center max-w-2xl">
            <div ref={shineRef} className="absolute inset-0 z-0 pointer-events-none" />
            <div className="relative z-10" style={{ textShadow: '0 4px 20px rgba(0,0,0,0.6)' }}>
              <h1 className="text-5xl md:text-8xl font-bold tracking-tight mb-4">
                <SplitText>Orian Traoré</SplitText>
              </h1>
              <p className="text-xl md:text-2xl text-gray-200 font-semibold tracking-widest uppercase mt-6">
                <SplitText>Chef de projet QA & Intégration IA</SplitText>
              </p>
            </div>
          </div>
        </section>

        <section ref={section2Ref} className="h-screen flex items-center justify-end px-6 md:px-24">
          <div className="glass-card bg-white/5 backdrop-blur-lg border border-white/10 rounded-2xl p-10 max-w-lg">
            <div style={{ textShadow: '0 4px 20px rgba(0,0,0,0.6)' }}>
              <h2 className="text-4xl font-bold mb-4"><SplitText>Expertise</SplitText></h2>
              <p className="text-gray-100 text-lg leading-relaxed font-medium mt-4 pt-1">
                <SplitText>Plus de 15 ans d'expérience. Spécialiste QA,</SplitText><br />
                <SplitText>Tests et Validations, Non Régression, écosystèmes SIP, software, hardware, devices et pilotage Agile.</SplitText>
              </p>
            </div>
          </div>
        </section>

        <section ref={section3Ref} className="h-screen flex items-center justify-start px-6 md:px-24">
          <div className="glass-card bg-white/5 backdrop-blur-lg border border-white/10 rounded-2xl p-10 max-w-lg">
            <div style={{ textShadow: '0 4px 20px rgba(0,0,0,0.6)' }}>
              <h2 className="text-4xl font-bold mb-4"><SplitText>Dernier Projet Phare</SplitText></h2>
              <p className="text-gray-100 text-lg leading-relaxed font-medium mt-4 pt-1">
                <SplitText>Lancement de Mon Standard Pro IA, le standard</SplitText><br />
                <SplitText>téléphonique IA grâce à la collaboration entre Volubile et Bouygues Télécom Pro</SplitText>
              </p>
            </div>
          </div>
        </section>

        <div className="h-[200vh]" />

        <section ref={section4Ref} className="h-screen w-full flex items-center justify-center px-6">
          <div className="glass-card bg-transparent backdrop-blur-3xl border border-white/10 rounded-[40px] p-16 md:p-24 text-center">
            <div className="big-text-container">
              <h1
                className="text-5xl md:text-7xl lg:text-9xl font-bold text-center leading-tight"
                style={{ textShadow: '0 0 80px rgba(255,255,255,0.4), 0 8px 30px rgba(0,0,0,0.9)' }}
              >
                <SplitText>L'assurance</SplitText> <br />
                <SplitText>de la qualité.</SplitText>
              </h1>
            </div>
          </div>
        </section>

        <div className="h-[100vh]" />
      </div>
    </main>
  );
}