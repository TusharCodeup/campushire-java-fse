import { Html } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { Suspense, useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import WorldPopup from "../components/WorldPopup";
import HomeWorld from "../scenes/HomeWorld";

type Hum = {
  context: AudioContext;
  gain: GainNode;
  oscillators: OscillatorNode[];
};

export default function Home() {
  const [stage, setStage] = useState(1);
  const [soundOn, setSoundOn] = useState(false);
  const hum = useRef<Hum | null>(null);

  useEffect(() => {
    return () => stopHum();
  }, []);

  const startHum = () => {
    const context = new AudioContext();
    const gain = context.createGain();
    const low = context.createOscillator();
    const pulse = context.createOscillator();
    low.type = "sine";
    pulse.type = "triangle";
    low.frequency.value = 48;
    pulse.frequency.value = 96;
    gain.gain.value = 0.025;
    low.connect(gain);
    pulse.connect(gain);
    gain.connect(context.destination);
    low.start();
    pulse.start();
    hum.current = { context, gain, oscillators: [low, pulse] };
  };

  const stopHum = () => {
    if (!hum.current) return;
    hum.current.gain.gain.setTargetAtTime(0, hum.current.context.currentTime, 0.05);
    window.setTimeout(() => {
      hum.current?.oscillators.forEach((oscillator) => oscillator.stop());
      hum.current?.context.close();
      hum.current = null;
    }, 160);
  };

  const toggleSound = () => {
    if (soundOn) {
      stopHum();
      setSoundOn(false);
    } else {
      startHum();
      setSoundOn(true);
    }
  };

  return (
    <section className="home-page">
      <div className="home-hud">
        <p>Rotate the world</p>
        <h1>Rift World</h1>
        <span>Drag the island or use A / D and arrow keys to discover portfolio gates.</span>
      </div>

      <WorldPopup stage={stage} />

      <button className="sound-toggle" type="button" onClick={toggleSound} aria-label="Toggle ambient sound">
        {soundOn ? <Volume2 size={20} /> : <VolumeX size={20} />}
        <span>{soundOn ? "Hum on" : "Hum off"}</span>
      </button>

      <Canvas
        className="world-canvas"
        shadows
        dpr={[1, 1.7]}
        camera={{ position: [0, 4.5, 10.5], fov: 48, near: 0.1, far: 100 }}
      >
        <Suspense fallback={<CanvasLoader />}>
          <HomeWorld stage={stage} setStage={setStage} />
        </Suspense>
      </Canvas>
    </section>
  );
}

function CanvasLoader() {
  return (
    <Html center className="canvas-loader">
      <div></div>
      <span>Opening rift</span>
    </Html>
  );
}
