import { useEffect, useRef } from "react";
import * as THREE from "three";

export default function App() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    /* =========================================
       SCENE
    ========================================= */
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x030405, 0.026);

    /* =========================================
       CAMERA
    ========================================= */
    const camera = new THREE.PerspectiveCamera(
      70,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    camera.position.z = 7;

    /* =========================================
       RENDERER
    ========================================= */
    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);

    /* =========================================
       LIGHTS
    ========================================= */
    const purpleLight = new THREE.PointLight(0x7357ff, 100, 35);
    purpleLight.position.set(4, 4, 5);

    const blueLight = new THREE.PointLight(0x27b8ff, 80, 35);
    blueLight.position.set(-5, -4, 5);

    scene.add(purpleLight, blueLight);

    /* =========================================
       CORE
    ========================================= */
    const coreGeometry = new THREE.IcosahedronGeometry(1.55, 5);
    const coreMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xdedcff,
      metalness: 0.95,
      roughness: 0.12,
      transmission: 0.08,
      clearcoat: 1,
      emissive: new THREE.Color(0x4025a8),
      emissiveIntensity: 2.3,
    });
    const core = new THREE.Mesh(coreGeometry, coreMaterial);
    scene.add(core);

    /* =========================================
       WIREFRAME CORE
    ========================================= */
    const wireGeometry = new THREE.IcosahedronGeometry(1.95, 2);
    const wireMaterial = new THREE.MeshBasicMaterial({
      color: 0x7c6fff,
      wireframe: true,
      transparent: true,
      opacity: 0.2,
    });
    const wireCore = new THREE.Mesh(wireGeometry, wireMaterial);
    scene.add(wireCore);

    /* =========================================
       ORBITAL SYSTEM
    ========================================= */
    const ringGeometry = new THREE.TorusGeometry(2.25, 0.014, 16, 180);
    const ringMaterial = new THREE.MeshBasicMaterial({
      color: 0x9488ff,
      transparent: true,
      opacity: 0.48,
    });

    const ring1 = new THREE.Mesh(ringGeometry, ringMaterial);
    const ring2 = new THREE.Mesh(ringGeometry, ringMaterial);
    const ring3 = new THREE.Mesh(ringGeometry, ringMaterial);

    ring1.rotation.x = Math.PI / 2;
    ring2.rotation.y = Math.PI / 2;
    ring3.rotation.z = Math.PI / 4;

    scene.add(ring1, ring2, ring3);

    /* =========================================
       PARTICLES
    ========================================= */
    const count = 4500;
    const positions = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      const radius = 18 + Math.random() * 70;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = radius * Math.cos(phi);
    }

    const particleGeometry = new THREE.BufferGeometry();
    particleGeometry.setAttribute(
      "position",
      new THREE.BufferAttribute(positions, 3)
    );

    const particleMaterial = new THREE.PointsMaterial({
      size: 0.045,
      color: 0xb8b3ff,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
    });

    const particles = new THREE.Points(particleGeometry, particleMaterial);
    scene.add(particles);

    /* =========================================
       DATA STREAM
    ========================================= */
    const streamCount = 1000;
    const streamPositions = new Float32Array(streamCount * 3);

    for (let i = 0; i < streamCount; i++) {
      streamPositions[i * 3] = (Math.random() - 0.5) * 18;
      streamPositions[i * 3 + 1] = (Math.random() - 0.5) * 18;
      streamPositions[i * 3 + 2] = (Math.random() - 0.5) * 18;
    }

    const streamGeometry = new THREE.BufferGeometry();
    streamGeometry.setAttribute(
      "position",
      new THREE.BufferAttribute(streamPositions, 3)
    );

    const streamMaterial = new THREE.PointsMaterial({
      size: 0.065,
      color: 0x48caff,
      transparent: true,
      opacity: 0.38,
      depthWrite: false,
    });

    const stream = new THREE.Points(streamGeometry, streamMaterial);
    scene.add(stream);

    /* =========================================
       SCROLL STATE
    ========================================= */
    let scrollTarget = 0;
    let scrollProgress = 0;

    function handleScroll() {
      const maxScroll = document.body.scrollHeight - window.innerHeight;
      scrollTarget = maxScroll > 0 ? window.scrollY / maxScroll : 0;
    }
    window.addEventListener("scroll", handleScroll);

    /* =========================================
       ANIMATION
    ========================================= */
    let rafId;
    function animate() {
      rafId = requestAnimationFrame(animate);

      const time = performance.now() * 0.001;

      scrollProgress += (scrollTarget - scrollProgress) * 0.065;

      /* CORE ROTATION */
      core.rotation.x = time * 0.18 + scrollProgress * Math.PI * 4;
      core.rotation.y = time * 0.32 + scrollProgress * Math.PI * 5;
      core.rotation.z = time * 0.12;

      /* WIRE SYSTEM */
      wireCore.rotation.x = -time * 0.12;
      wireCore.rotation.y = time * 0.2;
      wireCore.rotation.z = scrollProgress * 3;

      /* RINGS */
      ring1.rotation.z = time * 0.22 + scrollProgress * 5;
      ring2.rotation.x = time * 0.17 + scrollProgress * 4;
      ring3.rotation.y = time * 0.13 + scrollProgress * 3;

      /* CAMERA */
      camera.position.z = 7 - scrollProgress * 2.3;
      camera.position.y = Math.sin(scrollProgress * Math.PI * 1.5) * 1.5;
      camera.position.x = Math.sin(scrollProgress * Math.PI * 2) * 1.7;

      /* OBJECT MOVEMENT */
      core.position.y = Math.sin(time * 0.7) * 0.16;
      core.position.z = scrollProgress * 4;

      wireCore.position.copy(core.position);
      ring1.position.copy(core.position);
      ring2.position.copy(core.position);
      ring3.position.copy(core.position);

      /* PARTICLES */
      particles.rotation.y = time * 0.012 + scrollProgress * 1.5;
      particles.rotation.x = time * 0.006;

      stream.rotation.y = -time * 0.05;
      stream.rotation.z = scrollProgress * 2;

      /* LIGHT MOTION */
      purpleLight.position.x = Math.sin(time * 0.8) * 5;
      purpleLight.position.y = Math.cos(time * 0.7) * 4;
      blueLight.position.x = Math.cos(time * 0.55) * 6;
      blueLight.position.z = Math.sin(time * 0.7) * 5;

      camera.lookAt(core.position);
      renderer.render(scene, camera);
    }
    animate();

    /* =========================================
       RESIZE
    ========================================= */
    function handleResize() {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    }
    window.addEventListener("resize", handleResize);

    /* =========================================
       CLEANUP
    ========================================= */
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleResize);
      coreGeometry.dispose();
      coreMaterial.dispose();
      wireGeometry.dispose();
      wireMaterial.dispose();
      ringGeometry.dispose();
      ringMaterial.dispose();
      particleGeometry.dispose();
      particleMaterial.dispose();
      streamGeometry.dispose();
      streamMaterial.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <>
      <nav>
        <div className="logo">MI / SYSTEMS</div>
        <div className="nav-right">
          <div className="nav-coords">LAT 0.00 · LNG 0.00</div>
          <div className="nav-status">SYSTEM ONLINE</div>
        </div>
      </nav>

      <canvas id="bg" ref={canvasRef}></canvas>

      <main>
        {/* =========================================
             01 — HERO
        ========================================= */}
        <section className="left">
          <span className="section-number">01 — INTRO</span>
          <div className="hero-content">
            <h1>
              BUILDING
              <br />
              <span className="gradient">INTELLIGENCE</span>
            </h1>
            <p className="description">
              A visual journey through the engineering of modern artificial
              intelligence — from data and architectures to training,
              fine-tuning, evaluation and production.
            </p>
            <div className="hero-meta">
              <div className="hero-meta-item">DATA</div>
              <div className="hero-meta-item">MODELS</div>
              <div className="hero-meta-item">TRAINING</div>
              <div className="hero-meta-item">INFERENCE</div>
            </div>
          </div>
          <div className="section-line"></div>
        </section>

        {/* =========================================
             02 — DATA
        ========================================= */}
        <section className="right">
          <span className="section-number">02 — DATA</span>
          <div className="data-section">
            <div className="data-header">
              <span>DATA PIPELINE</span>
              <span>01 / 04</span>
            </div>
            <h2>
              Intelligence
              <br />
              <span className="gradient">starts with data.</span>
            </h2>
            <p className="description">
              Before a model can learn, information has to be transformed
              into something the model can understand. Quality data often
              determines the ceiling of the entire system.
            </p>
            <div className="data-grid">
              <div className="data-cell">
                <span className="data-cell-id">001</span>
                <span className="data-cell-title">Collection</span>
                <span className="data-cell-text">
                  Gather meaningful training signals from diverse sources.
                </span>
              </div>
              <div className="data-cell">
                <span className="data-cell-id">002</span>
                <span className="data-cell-title">Cleaning</span>
                <span className="data-cell-text">
                  Remove noise, errors, duplicates and low-signal content.
                </span>
              </div>
              <div className="data-cell">
                <span className="data-cell-id">003</span>
                <span className="data-cell-title">Transformation</span>
                <span className="data-cell-text">
                  Convert raw information into usable model representations.
                </span>
              </div>
              <div className="data-cell">
                <span className="data-cell-id">004</span>
                <span className="data-cell-title">Validation</span>
                <span className="data-cell-text">
                  Verify quality, consistency and distributional coverage.
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* =========================================
             03 — ARCHITECTURE
        ========================================= */}
        <section className="left">
          <span className="section-number">03 — ARCHITECTURE</span>
          <div className="hero-content">
            <h2>
              Designing
              <br />
              <span className="gradient">the machine.</span>
            </h2>
            <p className="description">
              The architecture determines how information moves through the
              system. Different problems require different forms of
              representation and learning.
            </p>
            <div className="arch-tags">
              <span className="arch-tag">TRANSFORMERS</span>
              <span className="arch-tag">CNN</span>
              <span className="arch-tag">LSTM / RNN</span>
              <span className="arch-tag">MULTIMODAL</span>
              <span className="arch-tag">DIFFUSION</span>
              <span className="arch-tag">MOE</span>
            </div>
          </div>
        </section>

        {/* =========================================
             04 — TRAINING
        ========================================= */}
        <section className="right">
          <span className="section-number">04 — TRAINING</span>
          <div className="data-section">
            <h2>
              Teaching a model
              <br />
              <span className="gradient">how to learn.</span>
            </h2>
            <p className="description">
              During training, the model repeatedly sees data, produces
              predictions, measures error and adjusts its parameters.
              Millions of iterations gradually shape useful behavior.
            </p>
            <div className="train-list">
              <div className="train-item">
                <span className="train-num">01</span>
                <div className="train-title">Forward Pass</div>
                <div className="train-desc">
                  Generate a prediction from the current parameters.
                </div>
              </div>
              <div className="train-item">
                <span className="train-num">02</span>
                <div className="train-title">Loss Computation</div>
                <div className="train-desc">
                  Measure the difference between prediction and target.
                </div>
              </div>
              <div className="train-item">
                <span className="train-num">03</span>
                <div className="train-title">Backpropagation</div>
                <div className="train-desc">
                  Calculate how each parameter contributed to error.
                </div>
              </div>
              <div className="train-item">
                <span className="train-num">04</span>
                <div className="train-title">Optimization</div>
                <div className="train-desc">
                  Update the network to improve future predictions.
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* =========================================
             05 — FINE-TUNING
        ========================================= */}
        <section className="left">
          <span className="section-number">05 — FINE-TUNING</span>
          <div className="hero-content">
            <h2>
              From general
              <br />
              <span className="gradient">to specific.</span>
            </h2>
            <p className="description">
              Foundation models can be adapted to a particular domain,
              workflow or behavior. Fine-tuning reshapes an existing model
              around carefully selected examples and objectives.
            </p>
            <div className="ft-markers">
              <div className="ft-marker">
                <span className="ft-marker-id">01</span>
                <span className="ft-marker-text">
                  Supervised Fine-Tuning
                </span>
              </div>
              <div className="ft-marker">
                <span className="ft-marker-id">02</span>
                <span className="ft-marker-text">Instruction Tuning</span>
              </div>
              <div className="ft-marker">
                <span className="ft-marker-id">03</span>
                <span className="ft-marker-text">
                  Parameter-Efficient (PEFT)
                </span>
              </div>
              <div className="ft-marker">
                <span className="ft-marker-id">04</span>
                <span className="ft-marker-text">Domain Adaptation</span>
              </div>
            </div>
          </div>
        </section>

        {/* =========================================
             06 — ALIGNMENT
        ========================================= */}
        <section className="right">
          <span className="section-number">06 — ALIGNMENT</span>
          <div className="data-section">
            <h2>
              Intelligence
              <br />
              <span className="gradient">needs direction.</span>
            </h2>
            <p className="description">
              Capability alone is not enough. AI systems need objectives,
              constraints and feedback that help shape useful behavior in
              real-world interactions.
            </p>
            <div className="align-matrix">
              <div className="align-cell">
                <span className="align-cell-label">SIGNAL A</span>
                <div className="align-cell-title">Preferences</div>
                <div className="align-cell-text">
                  Compare outputs according to human preferences.
                </div>
              </div>
              <div className="align-cell">
                <span className="align-cell-label">SIGNAL B</span>
                <div className="align-cell-title">Feedback</div>
                <div className="align-cell-text">
                  Turn evaluations into learning signals.
                </div>
              </div>
              <div className="align-cell">
                <span className="align-cell-label">SIGNAL C</span>
                <div className="align-cell-title">Reward</div>
                <div className="align-cell-text">
                  Optimize behavior toward desired outcomes.
                </div>
              </div>
              <div className="align-cell">
                <span className="align-cell-label">SIGNAL D</span>
                <div className="align-cell-title">Guardrails</div>
                <div className="align-cell-text">
                  Keep systems predictable and constrained.
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* =========================================
             07 — EVALUATION
        ========================================= */}
        <section className="left">
          <span className="section-number">07 — EVALUATION</span>
          <div className="hero-content">
            <h2>
              Does it
              <br />
              <span className="gradient">actually work?</span>
            </h2>
            <p className="description">
              A model is not finished when training ends. Evaluation
              measures whether the system performs reliably outside the
              training environment and under realistic conditions.
            </p>
            <div className="eval-strip">
              <span className="eval-metric">ACCURACY</span>
              <span className="eval-metric">ROBUSTNESS</span>
              <span className="eval-metric">LATENCY</span>
              <span className="eval-metric">COST</span>
              <span className="eval-metric">CALIBRATION</span>
              <span className="eval-metric">SAFETY</span>
            </div>
          </div>
        </section>

        {/* =========================================
             08 — DEPLOYMENT
        ========================================= */}
        <section className="right">
          <span className="section-number">08 — DEPLOYMENT</span>
          <div className="data-section">
            <h2>
              Turning a model
              <br />
              <span className="gradient">into a product.</span>
            </h2>
            <p className="description">
              Production AI combines models with APIs, retrieval,
              infrastructure, observability and user-facing systems. The
              result is an intelligent application that can operate
              continuously in the real world.
            </p>
            <div className="deploy-grid">
              <div className="deploy-card">
                <span className="deploy-id">01</span>
                <div className="deploy-title">Inference</div>
                <div className="deploy-text">
                  Serve model predictions through scalable endpoints.
                </div>
              </div>
              <div className="deploy-card">
                <span className="deploy-id">02</span>
                <div className="deploy-title">RAG</div>
                <div className="deploy-text">
                  Connect models to external knowledge sources.
                </div>
              </div>
              <div className="deploy-card">
                <span className="deploy-id">03</span>
                <div className="deploy-title">Infrastructure</div>
                <div className="deploy-text">
                  Run intelligent workloads reliably at scale.
                </div>
              </div>
              <div className="deploy-card">
                <span className="deploy-id">04</span>
                <div className="deploy-title">Observability</div>
                <div className="deploy-text">
                  Monitor quality, latency, drift and system health.
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* =========================================
             09 — FINAL
        ========================================= */}
        <section className="center final">
          <span className="section-number">09 — THE LOOP</span>
          <div className="hero-content">
            <h2>
              DATA.
              <br />
              <span className="gradient">LEARN.</span>
              <br />
              ADAPT.
              <br />
              DEPLOY.
            </h2>
            <p className="description">
              Modern AI is not a single model. It is a continuously evolving
              engineering system where data, architecture, training,
              fine-tuning, evaluation and deployment reinforce one another.
            </p>
            <div className="final-loop">
              <span className="loop-step">DATA</span>
              <span className="loop-arrow">→</span>
              <span className="loop-step">TRAIN</span>
              <span className="loop-arrow">→</span>
              <span className="loop-step">FINE-TUNE</span>
              <span className="loop-arrow">→</span>
              <span className="loop-step">EVALUATE</span>
              <span className="loop-arrow">→</span>
              <span className="loop-step">DEPLOY</span>
            </div>
          </div>
        </section>
      </main>

      <div className="scroll-indicator">SCROLL</div>
    </>
  );
}
