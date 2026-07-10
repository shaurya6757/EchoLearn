import React, { useState, useEffect, useRef } from 'react';
import p5 from 'p5';

// Grabs your token from the hidden .env file during compilation
const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY || '';
console.log('KEY CHECK:', import.meta.env.VITE_GEMINI_API_KEY ? 'KEY LOADED ✅' : 'KEY MISSING ❌');
function App() {
 
  // Main tab navigation — 'home' | 'concepts' | 'echolearn'
  const [activeTab, setActiveTab] = useState('home');

  // Which module is active inside Concept Visualizations
  const [activeTopic, setActiveTopic] = useState(null);

  // Which concept sidebar category is expanded
  const [activeConceptCategory, setActiveConceptCategory] = useState(null); // 'programming' | 'robotics' | 'ai' | 'custom'

  // Keep dropdown open/close state per category
  const [isProgrammingDropdownOpen, setIsProgrammingDropdownOpen] = useState(false);
  const [isRoboticsDropdownOpen, setIsRoboticsDropdownOpen] = useState(false);
  const [isAiDropdownOpen, setIsAiDropdownOpen] = useState(false);

  // Universal Inquiry & Routing States
  const [searchQuery, setSearchQuery] = useState('');
  const [routingVerification, setRoutingVerification] = useState(null); 
  const [unmatchedConcept, setUnmatchedConcept] = useState('');

  // Comprehensive Categorized Keyword Library
  const keywordLibrary = [
    // --- PROGRAMMING CATEGORY ---
    {
    id: 'variables',
    label: 'Variables & Labeled Storage',
    category: 'programming',
    keywords: ['variable', 'variables', 'box', 'score', 'string', 'integer', 'storage', 'data value']
    },
    {
    id: 'conditionals',
    label: 'Conditionals (If/Else Gate)',
    category: 'programming',
    keywords: ['conditional', 'conditionals', 'if', 'else', 'gate', 'decision', 'logic', 'branching']
    },
    {
    id: 'loops',
    label: 'Loops & Conveyor Belts',
    category: 'programming',
    keywords: ['loop', 'loops', 'for loop', 'while loop', 'repeat', 'conveyor', 'iteration']
    },
    {
    id: 'functions',
    label: 'Functions & Magic Blender',
    category: 'programming',
    keywords: ['function', 'functions', 'blender', 'juicer', 'input', 'output', 'argument', 'return', 'parameters']
    },
    {
    id: 'arrays_lists',
    label: 'Arrays & School Lockers',
    category: 'programming',
    keywords: ['array', 'arrays', 'list', 'lists', 'index', 'zero-indexed', 'locker', 'collection']
    },

    // --- ROBOTICS CATEGORY ---
    {
      id: 'sensor_fov',
      label: 'Sensor Range & Field of View',
      category: 'robotics',
      keywords: ['sensor', 'fov', 'field of view', 'ultrasonic', 'lidar', 'distance', 'sonar', 'ir range', 'beam', 'range', 'perception']
    },
    {
      id: 'pwm_control',
      label: 'PWM Motor Duty Cycle',
      category: 'robotics',
      keywords: ['pwm', 'duty cycle', 'pulse width', 'motor', 'rpm', 'analogwrite', 'speed control', 'frequency', 'voltage', 'actuator']
    },
    {
      id: 'robot_kinematics',
      label: 'Robot Kinematics (Forward & Inverse)',
      category: 'robotics',
      keywords: ['kinematics', 'forward kinematics', 'inverse kinematics', 'robotic arm', 'joint angle', 'end effector', 'degrees of freedom', 'dof', 'linkage', 'arm', 'joints']
    },
    {
      id: 'gear_ratios',
      label: 'Mechanical Advantage & Gear Ratios',
      category: 'robotics',
      keywords: ['gear', 'gear ratio', 'torque', 'speed', 'mechanical advantage', 'winch', 'rpm', 'teeth', 'reduction', 'spur gear', 'velocity']
    },
    {
      id: 'odometry_drift',
      label: 'Localization & Odometry Drift',
      category: 'robotics',
      keywords: ['odometry', 'drift', 'localization', 'dead reckoning', 'encoder', 'wheel slippage', 'slippage', 'friction', 'position estimation', 'tracking']
    },
    {
      id: 'control_loops',
      label: 'Open-Loop vs. Closed-Loop Systems',
      category: 'robotics',
      keywords: ['open loop', 'closed loop', 'feedback', 'control system', 'sensor feedback', 'error correction', 'stability']
    },
    {
      id: 'pid_tuning',
      label: 'PID Tuning & Stability',
      category: 'robotics',
      keywords: ['pid', 'tuning', 'proportional', 'integral', 'derivative', 'overshoot', 'steady state error', 'gain', 'settling time']
    },
    {
      id: 'diff_drive',
      label: 'Differential Drive Steering',
      category: 'robotics',
      keywords: ['differential drive', 'wheel velocity', 'steering', 'unicycle model', 'turning radius', 'agv', 'skid steer', 'wheels']
    },
    {
      id: 'pathfinding',
      label: 'Path Planning & Obstacle Avoidance',
      category: 'robotics',
      keywords: ['path planning', 'pathfinding', 'a*', 'dijkstra', 'obstacle avoidance', 'grid map', 'algorithm', 'navigation']
    },

    // --- ARTIFICIAL INTELLIGENCE CATEGORY ---
    {
      id: 'neural_networks',
      label: 'Neural Networks & Deep Learning',
      category: 'ai',
      keywords: ['neural network', 'neuron', 'weights', 'bias', 'backpropagation', 'layers', 'perceptron', 'activation function']
    },
    {
      id: 'kernels_svm',
      label: 'Kernels & Support Vector Machines',
      category: 'ai',
      keywords: ['kernel', 'kernels', 'svm', 'support vector machine', 'hyperplane', 'margin', 'classification', 'linear separation']
    },
    {
      id: 'computer_vision',
      label: 'Computer Vision & CNNs',
      category: 'ai',
      keywords: ['computer vision', 'cnn', 'convolutional', 'image processing', 'pixels', 'object detection', 'opencv']
    },
    {
      id: 'reinforcement_learning',
      label: 'Reinforcement Learning & Q-Learning',
      category: 'ai',
      keywords: ['reinforcement learning', 'q-learning', 'reward function', 'policy', 'agent', 'markov decision process', 'mdp', 'exploration', 'exploitation']
    },
    {
      id: 'transformers_llm',
      label: 'Transformers & Large Language Models',
      category: 'ai',
      keywords: ['transformer', 'llm', 'large language model', 'attention mechanism', 'self attention', 'tokenization', 'embeddings', 'prompt engineering', 'generative ai']
    },
    {
      id: 'unsupervised_clustering',
      label: 'Clustering & PCA (Unsupervised Learning)',
      category: 'ai',
      keywords: ['k-means', 'clustering', 'pca', 'principal component analysis', 'dimensionality reduction', 'unsupervised', 'centroids', 'variance', 'clusters']
    }
  ];

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const cleanQuery = searchQuery.toLowerCase().trim();
    if (!cleanQuery) return;

    const matchedModule = keywordLibrary.find(module => 
      module.keywords.some(keyword => cleanQuery.includes(keyword))
    );

    if (matchedModule) {
      setRoutingVerification({
        targetId: matchedModule.id,
        targetLabel: matchedModule.label
      });
    } else {
      setUnmatchedConcept(searchQuery);
      setActiveTopic('ai_fallback');
      setSearchQuery(''); 
    }
  };

  const confirmRouting = (isConfirmed) => {
    if (isConfirmed && routingVerification) {
      setActiveTopic(routingVerification.targetId);
    } else {
      setUnmatchedConcept(searchQuery);
      setActiveTopic('ai_fallback');
    }
    setRoutingVerification(null);
    setSearchQuery('');
  };

  return (
  <div style={{ padding: '0', margin: '0', fontFamily: 'sans-serif', backgroundColor: '#0f0f12', color: '#ffffff', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>

    {/* ── TOP NAVIGATION BAR ── */}
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      backgroundColor: '#16161a', borderBottom: '1px solid #2a2a32',
      padding: '0 32px', height: '56px', flexShrink: 0, position: 'sticky', top: 0, zIndex: 100
    }}>
      {/* Brand */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <span style={{ fontSize: '18px', fontWeight: '800', color: '#ffffff', letterSpacing: '-0.5px' }}>
          JetLearn
        </span>
        <span style={{ width: '1px', height: '20px', background: '#2a2a32' }} />
        <span style={{ fontSize: '12px', color: '#666673', fontWeight: '500' }}>
          Robotics & AI Platform
        </span>
      </div>

      {/* Tab Pills */}
      <div style={{ display: 'flex', gap: '4px', background: '#0f0f12', padding: '4px', borderRadius: '8px', border: '1px solid #2a2a32' }}>
        {[
          { id: 'home',     label: '🏠  Dashboard'              },
          { id: 'concepts', label: '🔬  Concept Visualizations' },
          { id: 'echolearn',label: '🎓  Personalised Study Material'},
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => {
              setActiveTab(tab.id);
              if (tab.id !== 'concepts') {
                setActiveTopic(null);
              } else if (!activeTopic) {
                setActiveTopic('ai_fallback');
              }
              setRoutingVerification(null);
            }}
            style={{
              padding: '7px 18px', borderRadius: '6px', border: 'none', cursor: 'pointer',
              fontWeight: '600', fontSize: '13px', transition: 'all 0.15s ease',
              backgroundColor: activeTab === tab.id ? '#2563eb' : 'transparent',
              color: activeTab === tab.id ? '#ffffff' : '#9ca3af',
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Right spacer to balance brand */}
      <div style={{ width: '180px' }} />
    </div>

    {/* ── BODY ── */}
    <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>

      {/* ── CONCEPT VISUALIZATIONS SECONDARY SIDEBAR ── */}
      {/* Only renders when the Concepts tab is active */}
      {activeTab === 'concepts' && (
        <div style={{
          width: '270px', flexShrink: 0,
          backgroundColor: '#16161a', borderRight: '1px solid #2a2a32',
          padding: '24px 14px', display: 'flex', flexDirection: 'column', gap: '8px',
          overflowY: 'auto'
        }}>
          <p style={{ fontSize: '10px', fontWeight: '700', color: '#666673', letterSpacing: '1.2px', textTransform: 'uppercase', margin: '0 0 10px 6px' }}>
            Select a Category
          </p>

          {/* PROGRAMMING */}
          <div>
            <div
              onClick={() => {
                const next = activeConceptCategory === 'programming' ? null : 'programming';
                setActiveConceptCategory(next);
                setIsProgrammingDropdownOpen(next === 'programming');
                setIsRoboticsDropdownOpen(false);
                setIsAiDropdownOpen(false);
              }}
              style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '11px 12px', borderRadius: '6px', cursor: 'pointer',
                backgroundColor: activeConceptCategory === 'programming' ? '#1e1b2e' : 'transparent',
                border: activeConceptCategory === 'programming' ? '1px solid #a855f7' : '1px solid transparent',
              }}
            >
              <span style={{ fontSize: '13px', fontWeight: '700', color: '#a855f7' }}>💻  Programming</span>
              <span style={{ fontSize: '10px', color: '#666673' }}>{isProgrammingDropdownOpen ? '▼' : '►'}</span>
            </div>
            {isProgrammingDropdownOpen && (
              <div style={{ paddingLeft: '10px', borderLeft: '1px solid #2a2a32', marginLeft: '8px', marginTop: '4px', display: 'flex', flexDirection: 'column', gap: '2px' }}>
                {keywordLibrary.filter(i => i.category === 'programming').map(item => (
                  <button key={item.id} onClick={() => setActiveTopic(item.id)}
                    style={{
                      padding: '9px 10px', textAlign: 'left', borderRadius: '4px', border: 'none', cursor: 'pointer',
                      backgroundColor: activeTopic === item.id ? '#a855f7' : 'transparent',
                      color: activeTopic === item.id ? '#ffffff' : '#aaabb8', fontSize: '12px', fontWeight: '500',
                    }}>
                    {item.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* ROBOTICS */}
          <div>
            <div
              onClick={() => {
                const next = activeConceptCategory === 'robotics' ? null : 'robotics';
                setActiveConceptCategory(next);
                setIsRoboticsDropdownOpen(next === 'robotics');
                setIsProgrammingDropdownOpen(false);
                setIsAiDropdownOpen(false);
              }}
              style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '11px 12px', borderRadius: '6px', cursor: 'pointer',
                backgroundColor: activeConceptCategory === 'robotics' ? '#0f1e2e' : 'transparent',
                border: activeConceptCategory === 'robotics' ? '1px solid #3b82f6' : '1px solid transparent',
              }}
            >
              <span style={{ fontSize: '13px', fontWeight: '700', color: '#3b82f6' }}>🤖  Robotics</span>
              <span style={{ fontSize: '10px', color: '#666673' }}>{isRoboticsDropdownOpen ? '▼' : '►'}</span>
            </div>
            {isRoboticsDropdownOpen && (
              <div style={{ paddingLeft: '10px', borderLeft: '1px solid #2a2a32', marginLeft: '8px', marginTop: '4px', display: 'flex', flexDirection: 'column', gap: '2px' }}>
                {keywordLibrary.filter(i => i.category === 'robotics').map(item => (
                  <button key={item.id} onClick={() => setActiveTopic(item.id)}
                    style={{
                      padding: '9px 10px', textAlign: 'left', borderRadius: '4px', border: 'none', cursor: 'pointer',
                      backgroundColor: activeTopic === item.id ? '#3b82f6' : 'transparent',
                      color: activeTopic === item.id ? '#ffffff' : '#aaabb8', fontSize: '12px', fontWeight: '500',
                    }}>
                    {item.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* AI */}
          <div>
            <div
              onClick={() => {
                const next = activeConceptCategory === 'ai' ? null : 'ai';
                setActiveConceptCategory(next);
                setIsAiDropdownOpen(next === 'ai');
                setIsProgrammingDropdownOpen(false);
                setIsRoboticsDropdownOpen(false);
              }}
              style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '11px 12px', borderRadius: '6px', cursor: 'pointer',
                backgroundColor: activeConceptCategory === 'ai' ? '#0e1f1a' : 'transparent',
                border: activeConceptCategory === 'ai' ? '1px solid #10b981' : '1px solid transparent',
              }}
            >
              <span style={{ fontSize: '13px', fontWeight: '700', color: '#10b981' }}>🧠  AI & Data</span>
              <span style={{ fontSize: '10px', color: '#666673' }}>{isAiDropdownOpen ? '▼' : '►'}</span>
            </div>
            {isAiDropdownOpen && (
              <div style={{ paddingLeft: '10px', borderLeft: '1px solid #2a2a32', marginLeft: '8px', marginTop: '4px', display: 'flex', flexDirection: 'column', gap: '2px' }}>
                {keywordLibrary.filter(i => i.category === 'ai').map(item => (
                  <button key={item.id} onClick={() => setActiveTopic(item.id)}
                    style={{
                      padding: '9px 10px', textAlign: 'left', borderRadius: '4px', border: 'none', cursor: 'pointer',
                      backgroundColor: activeTopic === item.id ? '#10b981' : 'transparent',
                      color: activeTopic === item.id ? '#ffffff' : '#aaabb8', fontSize: '12px', fontWeight: '500',
                    }}>
                    {item.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* CUSTOM */}
          <div>
            <div
              onClick={() => {
                const next = activeConceptCategory === 'custom' ? null : 'custom';
                setActiveConceptCategory(next);
                if (next === 'custom') setActiveTopic('ai_fallback');
                setIsProgrammingDropdownOpen(false);
                setIsRoboticsDropdownOpen(false);
                setIsAiDropdownOpen(false);
              }}
              style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '11px 12px', borderRadius: '6px', cursor: 'pointer',
                backgroundColor: activeConceptCategory === 'custom' ? '#1f1a0e' : 'transparent',
                border: activeConceptCategory === 'custom' ? '1px solid #f59e0b' : '1px solid transparent',
              }}
            >
              <span style={{ fontSize: '13px', fontWeight: '700', color: '#f59e0b' }}>✨  Custom</span>
              <span style={{ fontSize: '10px', color: '#666673' }}>{activeConceptCategory === 'custom' ? '▼' : '►'}</span>
            </div>
            {activeConceptCategory === 'custom' && (
              <div style={{ padding: '10px 10px 4px', marginLeft: '8px', borderLeft: '1px solid #2a2a32' }}>
                <p style={{ fontSize: '11px', color: '#666673', margin: '0' }}>
                  Type any concept in the search bar on the right to generate an AI visualization.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── MAIN CONTENT VIEWPORT ── */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '36px 40px', display: 'flex', flexDirection: 'column' }}>

        {/* ── ROUTING VERIFICATION BANNER (concepts tab only) ── */}
        {routingVerification && activeTab === 'concepts' && (
          <div style={{
            backgroundColor: '#16161a', border: '1px solid #2563eb', padding: '20px',
            borderRadius: '8px', marginBottom: '25px', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          }}>
            <div>
              <h4 style={{ margin: '0 0 4px 0', color: '#ffffff', fontSize: '15px', fontWeight: '600' }}>Intent Verification</h4>
              <p style={{ margin: '0', color: '#9ca3af', fontSize: '13px' }}>
                Matched local module: <strong>{routingVerification.targetLabel}</strong>. Load it?
              </p>
            </div>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button onClick={() => confirmRouting(true)} style={{ padding: '8px 16px', backgroundColor: '#2563eb', border: 'none', borderRadius: '4px', color: '#fff', fontWeight: '600', cursor: 'pointer', fontSize: '13px' }}>Yes, Load</button>
              <button onClick={() => confirmRouting(false)} style={{ padding: '8px 16px', backgroundColor: '#dc2626', border: 'none', borderRadius: '4px', color: '#fff', fontWeight: '600', cursor: 'pointer', fontSize: '13px' }}>No, AI Generate</button>
            </div>
          </div>
        )}

        {/* ════════════════════════════════
            TAB 1: DASHBOARD (home)
            ChatCompanion lives here
            ════════════════════════════════ */}
        {activeTab === 'home' && (
          <div style={{ flex: 1 }}>
            <div style={{ marginBottom: '28px' }}>
              <p style={{ fontSize: '11px', color: '#2563eb', fontWeight: '800', letterSpacing: '1.5px', textTransform: 'uppercase', margin: '0 0 8px 0' }}>
                Lesson Companion
              </p>
              <h2 style={{ color: '#ffffff', margin: '0', fontSize: '28px', fontWeight: '700', letterSpacing: '-0.5px' }}>
                Ask anything about your session
              </h2>
              <p style={{ color: '#666673', fontSize: '13px', margin: '8px 0 0 0' }}>
                Grounded in your latest EchoLearn study guide.
              </p>
            </div>
            <ChatCompanion />
          </div>
        )}

        {/* ════════════════════════════════
            TAB 2: CONCEPT VISUALIZATIONS
            ════════════════════════════════ */}
        {activeTab === 'concepts' && (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>

            {/* Module renders */}
            {activeTopic === 'variables'               && <VariablesModule />}
            {activeTopic === 'conditionals'            && <ConditionalsModule />}
            {activeTopic === 'loops'                   && <LoopsModule />}
            {activeTopic === 'functions'               && <FunctionsModule />}
            {activeTopic === 'arrays_lists'            && <ArraysListsModule />}
            {activeTopic === 'sensor_fov'              && <SensorFovModule />}
            {activeTopic === 'pwm_control'             && <PwmModule />}
            {activeTopic === 'robot_kinematics'        && <KinematicsModule />}
            {activeTopic === 'gear_ratios'             && <GearRatiosModule />}
            {activeTopic === 'odometry_drift'          && <OdometryDriftModule />}
            {activeTopic === 'control_loops'           && <ControlLoopsModule />}
            {activeTopic === 'pid_tuning'              && <PidTuningModule />}
            {activeTopic === 'diff_drive'              && <DiffDriveModule />}
            {activeTopic === 'pathfinding'             && <PathfindingModule />}
            {activeTopic === 'neural_networks'         && <NeuralNetworksModule />}
            {activeTopic === 'kernels_svm'             && <KernelsSvmModule />}
            {activeTopic === 'computer_vision'         && <ComputerVisionModule />}
            {activeTopic === 'reinforcement_learning'  && <ReinforcementLearningModule />}
            {activeTopic === 'transformers_llm'        && <TransformersLlmModule />}
            {activeTopic === 'unsupervised_clustering' && <UnsupervisedClusteringModule />}
            {activeTopic === 'ai_fallback'             && <AiFallbackModule query={unmatchedConcept} />}

            {/* Persistent Follow-Up Doubt Bar below all hardcoded modules */}
            {activeTopic && activeTopic !== 'home' && activeTopic !== 'ai_fallback' && !['echo_dashboard', 'echo_chat', 'echo_assign'].includes(activeTopic) && (
              <ModuleDoubtBar topic={activeTopic} />
            )}
            
{/* ── CUSTOM VISUAL GENERATOR — only shown when Custom category is active ── */}
{activeTopic === 'ai_fallback' && (
  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', minHeight: '60vh', gap: '16px' }}>
    <span style={{ fontSize: '44px' }}>✨</span>
    <h3 style={{ color: '#ffffff', margin: '0', fontSize: '22px', fontWeight: '700', letterSpacing: '-0.3px' }}>
      Generate a Custom Visual
    </h3>
    <p style={{ color: '#666673', fontSize: '13px', margin: '0', textAlign: 'center', maxWidth: '420px', lineHeight: '1.6' }}>
      Enter any topic you want explained visually — our AI will generate an interactive diagram just for it.
    </p>
    <form onSubmit={handleSearchSubmit} style={{ width: '100%', maxWidth: '520px', display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '8px' }}>
      <input
        type="text"
        placeholder="e.g. Fourier transforms, Binary trees, Gradient descent..."
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        style={{
          padding: '16px 20px', borderRadius: '8px', border: '1px solid #f59e0b',
          backgroundColor: '#16161a', color: '#ffffff', fontSize: '14px', outline: 'none',
          boxShadow: '0 0 0 1px rgba(245,158,11,0.15)',
        }}
      />
      <button type="submit" style={{
        padding: '14px', borderRadius: '8px', border: 'none',
        backgroundColor: '#f59e0b', color: '#000000', fontWeight: '800',
        cursor: 'pointer', fontSize: '14px', letterSpacing: '0.2px'
      }}>
        Generate Visual
      </button>
    </form>
  </div>
)}
          </div>
        )}

        {/* ════════════════════════════════
            TAB 3: ECHOLEARN
            Study guides + assignments
            ════════════════════════════════ */}
        {activeTab === 'echolearn' && (
          <div style={{ flex: 1 }}>
            <div style={{ marginBottom: '28px' }}>
              <p style={{ fontSize: '11px', color: '#f59e0b', fontWeight: '800', letterSpacing: '1.5px', textTransform: 'uppercase', margin: '0 0 8px 0' }}>
                EchoLearn Session Hub
              </p>
              <h2 style={{ color: '#ffffff', margin: '0', fontSize: '28px', fontWeight: '700', letterSpacing: '-0.5px' }}>
                Your Lesson Materials
              </h2>
              <p style={{ color: '#666673', fontSize: '13px', margin: '8px 0 0 0' }}>
                Study guides auto-update as EchoLearn processes your Zoom recordings.
              </p>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', alignItems: 'stretch' }}>
              <SessionDashboard />
              <AssignmentPanel />
            </div>
          </div>
        )}

      </div>
    </div>
  </div>
);
}

/* ==========================================================================
   PROGRAMMING MODULE 1: VARIABLES (LABELED STORAGE BOX)
   ========================================================================== */
function VariablesModule() {
  const [inputValue, setInputValue] = useState('ShadowNinja');
  const [variableType, setVariableType] = useState('String (Text)');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', width: '100%' }}>
      <div style={{ background: '#16161a', padding: '20px', borderRadius: '8px', border: '1px solid #2a2a32', display: 'flex', gap: '20px', flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ flex: '1', minWidth: '200px' }}>
          <label style={{ fontSize: '12px', color: '#aaabb8', display: 'block', marginBottom: '6px', fontWeight: 'bold' }}>Change Variable Value Inside Box</label>
          <input 
            type="text" 
            value={inputValue} 
            onChange={(e) => setInputValue(e.target.value)} 
            style={{ width: '100%', padding: '10px', background: '#0f0f12', border: '1px solid #2a2a32', borderRadius: '4px', color: '#fff', outline: 'none' }}
          />
        </div>
        <div style={{ flex: '1', minWidth: '150px' }}>
          <label style={{ fontSize: '12px', color: '#aaabb8', display: 'block', marginBottom: '6px', fontWeight: 'bold' }}>Data Type Profile</label>
          <select value={variableType} onChange={(e) => setVariableType(e.target.value)} style={{ width: '100%', padding: '10px', background: '#2a2a32', border: 'none', borderRadius: '4px', color: '#fff', outline: 'none' }}>
            <option>String (Text Data)</option>
            <option>Integer (Whole Numbers)</option>
            <option>Boolean (True/False states)</option>
          </select>
        </div>
      </div>

      <div style={{ border: '1px solid #2a2a32', borderRadius: '8px', overflow: 'hidden', backgroundColor: '#121216', padding: '30px', textAlign: 'center' }}>
        <h3 style={{ color: '#a855f7', marginTop: '0' }}>Visual Variable Simulator</h3>
        <p style={{ color: '#aaabb8', fontSize: '14px' }}>In code: <code style={{color: '#10b981'}}>let username = "{inputValue}";</code></p>
        
        <div style={{ display: 'inline-block', border: '4px dashed #a855f7', borderRadius: '12px', background: '#16161a', padding: '25px 50px', position: 'relative', marginTop: '20px', boxShadow: '0 10px 25px rgba(0,0,0,0.3)' }}>
          <div style={{ position: 'absolute', top: '-14px', left: '20px', background: '#a855f7', color: '#fff', fontSize: '11px', fontWeight: 'bold', padding: '2px 10px', borderRadius: '4px', textTransform: 'uppercase' }}>
            Label Variable Name: username
          </div>
          <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#fff', letterSpacing: '0.5px' }}>
             📦 "{inputValue}"
          </div>
          <div style={{ fontSize: '11px', color: '#7b7c8a', marginTop: '8px' }}>
            Current Value (Type: {variableType.split(' ')[0]})
          </div>
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
   PROGRAMMING MODULE 2: CONDITIONALS (AMUSEMENT PARK HEIGHT GATE)
   ========================================================================== */
function ConditionalsModule() {
  const [height, setHeight] = useState(52);
  const isAllowed = height >= 48;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', width: '100%' }}>
      <div style={{ background: '#16161a', padding: '20px', borderRadius: '8px', border: '1px solid #2a2a32' }}>
        <label style={{ fontSize: '12px', color: '#aaabb8', display: 'block', marginBottom: '6px', fontWeight: 'bold' }}>
          Adjust Character Height: {height} inches
        </label>
        <input type="range" min="35" max="65" value={height} onChange={(e) => setHeight(Number(e.target.value))} style={{ width: '100%' }} />
      </div>

      <div style={{ border: '1px solid #2a2a32', borderRadius: '8px', backgroundColor: '#121216', padding: '30px' }}>
        <div style={{ background: '#0f0f12', padding: '12px', borderRadius: '6px', borderLeft: '4px solid #3b82f6', fontFamily: 'monospace', marginBottom: '25px', fontSize: '14px' }}>
          <span style={{ color: '#f43f5e' }}>if</span> (riderHeight &gt;= <span style={{ color: '#3b82f6' }}>48</span>) &#123;<br />
          &nbsp;&nbsp;<span style={{ color: '#10b981' }}>// Route to Giant Roller Coaster</span><br />
          &#125; <span style={{ color: '#f43f5e' }}>else</span> &#123;<br />
          &nbsp;&nbsp;<span style={{ color: '#d97706' }}>// Route to Bumper Cars</span><br />
          &#125;
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-around', alignItems: 'center', minHeight: '150px', flexWrap: 'wrap', gap: '20px' }}>
          <div style={{ opacity: isAllowed ? 1 : 0.25, transition: 'all 0.3s', padding: '20px', background: '#16161a', borderRadius: '8px', border: isAllowed ? '2px solid #10b981' : '1px solid #2a2a32', width: '200px', textAlign: 'center' }}>
            <div style={{ fontSize: '40px' }}>🎢</div>
            <h4 style={{ margin: '10px 0 5px 0', color: '#10b981' }}>IF path (TRUE)</h4>
            <span style={{ fontSize: '12px', color: '#aaabb8' }}>Access Roller Coaster</span>
          </div>

          <div style={{ fontSize: '30px', transform: isAllowed ? 'rotate(-15deg)' : 'rotate(15deg)', transition: 'transform 0.4s', color: '#a855f7' }}>
            🚧 {isAllowed ? '👉 Gate Opened Left' : '👈 Gate Blocked Right'}
          </div>

          <div style={{ opacity: !isAllowed ? 1 : 0.25, transition: 'all 0.3s', padding: '20px', background: '#16161a', borderRadius: '8px', border: !isAllowed ? '2px solid #d97706' : '1px solid #2a2a32', width: '200px', textAlign: 'center' }}>
            <div style={{ fontSize: '40px' }}>🚗</div>
            <h4 style={{ margin: '10px 0 5px 0', color: '#d97706' }}>ELSE path (FALSE)</h4>
            <span style={{ fontSize: '12px', color: '#aaabb8' }}>Redirect to Bumper Cars</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
   PROGRAMMING MODULE 3: LOOPS (THE CUPCAKE CONVEYOR BELT)
   ========================================================================== */
function LoopsModule() {
  const [loopLimit, setLoopLimit] = useState(4);
  const [activeIteration, setActiveIteration] = useState(-1);
  const [isRunning, setIsRunning] = useState(false);

  const startConveyor = () => {
    if (isRunning) return;
    setIsRunning(true);
    setActiveIteration(0);
  };

  useEffect(() => {
    if (!isRunning) return;
    if (activeIteration >= loopLimit) {
      setIsRunning(false);
      return;
    }
    const timer = setTimeout(() => {
      setActiveIteration(prev => prev + 1);
    }, 1200);
    return () => clearTimeout(timer);
  }, [activeIteration, isRunning, loopLimit]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', width: '100%' }}>
      <div style={{ background: '#16161a', padding: '20px', borderRadius: '8px', border: '1px solid #2a2a32', display: 'flex', gap: '30px', alignItems: 'center' }}>
        <div>
          <label style={{ fontSize: '12px', color: '#aaabb8', display: 'block', marginBottom: '4px', fontWeight: 'bold' }}>Set For Loop Limit (Iterations)</label>
          <input type="number" min="1" max="6" value={loopLimit} onChange={(e) => setLoopLimit(Math.max(1, Number(e.target.value)))} style={{ width: '120px', padding: '8px', background: '#0f0f12', color: '#fff', border: '1px solid #2a2a32', borderRadius: '4px' }} />
        </div>
        <button onClick={startConveyor} disabled={isRunning} style={{ padding: '12px 24px', background: isRunning ? '#2a2a32' : '#2563eb', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: isRunning ? 'default' : 'pointer', marginTop: '15px' }}>
          {isRunning ? 'Conveyor Spinning...' : '▶ Run For Loop Simulation'}
        </button>
      </div>

      <div style={{ border: '1px solid #2a2a32', borderRadius: '8px', backgroundColor: '#121216', padding: '30px' }}>
        <p style={{ color: '#aaabb8', fontSize: '13px', margin: '0 0 15px 0' }}>
          Loop Tracker Condition: <code style={{color: '#a855f7'}}>for (let i = 0; i &lt; {loopLimit}; i++)</code>
        </p>

        <div style={{ background: '#16161a', border: '2px solid #2a2a32', borderRadius: '10px', padding: '20px', display: 'flex', gap: '15px', justifyContent: 'center', alignItems: 'center', overflowX: 'auto', minHeight: '120px' }}>
          {Array.from({ length: loopLimit }).map((_, idx) => {
            const isProcessed = idx < activeIteration;
            const isProcessingNow = idx === activeIteration;
            return (
              <div key={idx} style={{ padding: '15px', background: isProcessingNow ? '#2563eb' : '#0f0f12', borderRadius: '8px', border: isProcessingNow ? '2px solid #fff' : '1px solid #2a2a32', textAlign: 'center', width: '90px', transition: 'all 0.3s' }}>
                <div style={{ fontSize: '28px' }}>{isProcessed || isProcessingNow ? '🧁' : '⚪'}</div>
                <div style={{ fontSize: '11px', color: isProcessingNow ? '#fff' : '#7b7c8a', marginTop: '5px', fontWeight: 'bold' }}>i = {idx}</div>
                <div style={{ fontSize: '9px', color: isProcessingNow ? '#fff' : '#10b981' }}>{isProcessingNow ? '🧁 Frosting!' : isProcessed ? 'Completed' : 'Queued'}</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
   PROGRAMMING MODULE 4: FUNCTIONS (THE SMOOTHIE BLENDER PIPELINE)
   ========================================================================== */
function FunctionsModule() {
  const [fruitInput, setFruitInput] = useState('🍎 Apple');
  const [isProcessing, setIsProcessing] = useState(false);
  const [outputReturn, setOutputReturn] = useState('');

  const invokeFunction = () => {
    setIsProcessing(true);
    setOutputReturn('');
    setTimeout(() => {
      setIsProcessing(false);
      setOutputReturn(`🍹 Delicious ${fruitInput.split(' ')[1]} Smoothie`);
    }, 1500);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', width: '100%' }}>
      <div style={{ background: '#16161a', padding: '20px', borderRadius: '8px', border: '1px solid #2a2a32', display: 'flex', gap: '25px', alignItems: 'center' }}>
        <div>
          <label style={{ fontSize: '12px', color: '#aaabb8', display: 'block', marginBottom: '6px', fontWeight: 'bold' }}>Choose Input Argument</label>
          <select value={fruitInput} onChange={(e) => setFruitInput(e.target.value)} style={{ padding: '10px', background: '#0f0f12', color: '#fff', border: '1px solid #2a2a32', borderRadius: '4px', width: '180px' }}>
            <option>🍎 Apple</option>
            <option>🍓 Strawberry</option>
            <option>🍌 Banana</option>
          </select>
        </div>
        <button onClick={invokeFunction} style={{ padding: '12px 24px', background: '#10b981', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', marginTop: '16px' }}>
          Call Function: makeSmoothie()
        </button>
      </div>

      <div style={{ border: '1px solid #2a2a32', borderRadius: '8px', backgroundColor: '#121216', padding: '30px', display: 'flex', gap: '30px', flexWrap: 'wrap' }}>
        <div style={{ flex: '1', minWidth: '250px' }}>
          <h4 style={{ margin: '0 0 10px 0', color: '#10b981' }}>Function Declaration Engine</h4>
          <div style={{ fontFamily: 'monospace', background: '#0f0f12', padding: '15px', borderRadius: '6px', fontSize: '13px', borderLeft: '4px solid #10b981' }}>
            <span style={{color: '#3b82f6'}}>function</span> makeSmoothie(<span style={{color: '#d97706'}}>ingredient</span>) &#123;<br />
            &nbsp;&nbsp;<span style={{color: '#7b7c8a'}}>// 1. Blade spinning code runs</span><br />
            &nbsp;&nbsp;<span style={{color: '#7b7c8a'}}>// 2. Mixes raw materials</span><br />
            &nbsp;&nbsp;<span style={{color: '#f43f5e'}}>return</span> "🍹 Combined " + <span style={{color: '#d97706'}}>ingredient</span>;<br />
            &#125;
          </div>
        </div>

        <div style={{ flex: '1', minWidth: '250px', background: '#16161a', padding: '20px', borderRadius: '8px', textAlign: 'center', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
          <div style={{ fontSize: '11px', color: '#aaabb8', fontWeight: 'bold', letterSpacing: '0.5px', textTransform: 'uppercase' }}>Machine Visualization Workspace</div>
          
          <div style={{ margin: '20px 0', fontSize: '15px', color: '#fff' }}>
            Input Argument Passed ➔ <span style={{ color: '#d97706', fontWeight: 'bold' }}>{fruitInput}</span>
          </div>

          <div style={{ width: '100px', height: '120px', border: '3px solid #666673', borderRadius: '10px 10px 20px 20px', background: isProcessing ? '#ef4444' : '#2a2a32', display: 'flex', justifyContent: 'center', alignItems: 'center', fontSize: '40px', transition: 'background 0.3s' }}>
            {isProcessing ? '🌀' : ' Blender'}
          </div>

          <div style={{ marginTop: '20px', minHeight: '24px', color: '#10b981', fontWeight: 'bold', fontSize: '16px' }}>
            {outputReturn ? `Returned Output Value: ${outputReturn}` : isProcessing ? 'Processing input structure...' : 'Awaiting initialization call...'}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
   PROGRAMMING MODULE 5: ARRAYS & LISTS (THE SCHOOL LOCKER ROW)
   ========================================================================== */
function ArraysListsModule() {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const lockerContents = ['🛹 Skateboard', '🍱 Lunchbox', '🎧 Headphones', '🏀 Basketball'];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', width: '100%' }}>
      <div style={{ background: '#16161a', padding: '20px', borderRadius: '8px', border: '1px solid #2a2a32' }}>
        <label style={{ fontSize: '12px', color: '#aaabb8', display: 'block', marginBottom: '8px', fontWeight: 'bold', textTransform: 'uppercase' }}>
          Query Index Target Pointer: <code style={{color: '#2563eb'}}>backpackContents[{selectedIndex}]</code>
        </label>
        <div style={{ display: 'flex', gap: '8px' }}>
          {lockerContents.map((_, idx) => (
            <button 
              key={idx} 
              onClick={() => setSelectedIndex(idx)} 
              style={{ flex: '1', padding: '10px', borderRadius: '4px', border: 'none', cursor: 'pointer', fontWeight: 'bold', backgroundColor: selectedIndex === idx ? '#2563eb' : '#2a2a32', color: '#fff' }}
            >
              Query Index [{idx}]
            </button>
          ))}
        </div>
      </div>

      <div style={{ border: '1px solid #2a2a32', borderRadius: '8px', backgroundColor: '#121216', padding: '30px', textAlign: 'center' }}>
        <h3 style={{ color: '#fff', marginTop: '0', fontSize: '18px' }}>Zero-Based Index Array Array Layout</h3>
        <p style={{ color: '#aaabb8', fontSize: '13px' }}>Array declaration: <code>let backpackContents = ["Skateboard", "Lunchbox", "Headphones", "Basketball"];</code></p>
        
        <div style={{ display: 'flex', gap: '15px', justifyContent: 'center', marginTop: '25px', flexWrap: 'wrap' }}>
          {lockerContents.map((item, idx) => {
            const isCurrent = idx === selectedIndex;
            return (
              <div key={idx} style={{ width: '120px', border: isCurrent ? '3px solid #2563eb' : '2px solid #2a2a32', borderRadius: '8px', backgroundColor: '#16161a', overflow: 'hidden', transform: isCurrent ? 'scale(1.05)' : 'scale(1)', transition: 'all 0.2s' }}>
                <div style={{ backgroundColor: isCurrent ? '#2563eb' : '#2a2a32', color: '#fff', padding: '6px', fontSize: '12px', fontWeight: 'bold' }}>
                  Index {idx}
                </div>
                <div style={{ padding: '25px 10px', fontSize: '20px', minHeight: '40px', background: isCurrent ? '#1f2937' : '#16161a' }}>
                  {isCurrent ? item : '🔒'}
                </div>
              </div>
            );
          })}
        </div>

        <div style={{ marginTop: '25px', padding: '15px', background: '#0f0f12', borderRadius: '6px', display: 'inline-block', border: '1px solid #2a2a32' }}>
          Resulting Data Object Matrix Evaluation: <strong style={{color: '#2563eb'}}>"{lockerContents[selectedIndex]}"</strong>
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
   MODULE 1: SENSOR FIELD OF VIEW & RANGE
   ========================================================================== */
function SensorFovModule() {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const [fov, setFov] = useState(60);       
  const [range, setRange] = useState(180);   
  const [sensorType, setSensorType] = useState('Ultrasonic');

  const runtimeProps = useRef({ fov, range, sensorType });
  useEffect(() => { runtimeProps.current = { fov, range, sensorType }; }, [fov, range, sensorType]);

  const handleSensorChange = (type) => {
    setSensorType(type);
    if (type === 'Ultrasonic') { setFov(60); setRange(180); }
    else if (type === 'LiDAR') { setFov(5); setRange(320); }
    else if (type === 'IR Long Range') { setFov(15); setRange(240); }
  };

  useEffect(() => {
    let isMounted = true; 
    const container = canvasRef.current;
    if (!container) return;
    container.innerHTML = '';
    let p5Instance;
    
    const sketch = (p) => {
      let obstacle = { x: 450, y: 200, radius: 20, isDragging: false };
      let sensorPos = { x: 80, y: 200 };

      p.setup = () => {
        if (!isMounted) { p.noLoop(); p.remove(); return; }
        const width = containerRef.current ? containerRef.current.offsetWidth : 900;
        p.createCanvas(width, 400);
      };

      p.windowResized = () => {
        const width = containerRef.current ? containerRef.current.offsetWidth : 900;
        p.resizeCanvas(width, 400);
      };

      p.draw = () => {
        const { fov: currentFov, range: currentRange, sensorType: currentSensorType } = runtimeProps.current;
        p.background('#121216'); 

        p.stroke('#1e1e24');
        p.strokeWeight(1);
        for (let i = 0; i < p.width; i += 40) p.line(i, 0, i, p.height);
        for (let i = 0; i < p.height; i += 40) p.line(0, i, p.width, i);

        let dx = obstacle.x - sensorPos.x;
        let dy = obstacle.y - sensorPos.y;
        let distance = p.dist(sensorPos.x, sensorPos.y, obstacle.x, obstacle.y);
        let angleToObstacle = p.degrees(p.atan2(dy, dx));
        if (angleToObstacle < -180) angleToObstacle += 360;
        
        let isInsideRange = distance <= currentRange;
        let isInsideFov = Math.abs(angleToObstacle) <= currentFov / 2;
        let isDetected = isInsideRange && isInsideFov;

        p.noStroke();
        p.fill(isDetected ? 'rgba(220, 38, 38, 0.15)' : 'rgba(37, 99, 235, 0.1)');
        p.push();
        p.translate(sensorPos.x, sensorPos.y);
        p.arc(0, 0, currentRange * 2, currentRange * 2, p.radians(-currentFov / 2), p.radians(currentFov / 2), p.PIE);
        p.pop();

        if (isDetected) {
          p.fill('#dc2626'); 
          p.stroke('#ffffff');
          p.strokeWeight(2);
        } else {
          p.fill('#d97706'); 
          p.noStroke();
        }
        p.ellipse(obstacle.x, obstacle.y, obstacle.radius * 2);

        p.fill('#2563eb');
        p.noStroke();
        if (currentSensorType === 'Ultrasonic') {
          p.rect(sensorPos.x - 15, sensorPos.y - 20, 15, 40, 3);
          p.fill('#ffffff');
          p.ellipse(sensorPos.x - 5, sensorPos.y - 10, 8); 
          p.ellipse(sensorPos.x - 5, sensorPos.y + 10, 8); 
        } else if (currentSensorType === 'LiDAR') {
          p.ellipse(sensorPos.x - 10, sensorPos.y, 30);
          p.fill('#0f0f12');
          p.ellipse(sensorPos.x - 10, sensorPos.y, 16);
          p.fill('#dc2626');
          p.ellipse(sensorPos.x - 10, sensorPos.y, 6);
        } else {
          p.rect(sensorPos.x - 15, sensorPos.y - 22, 15, 44, 2);
          p.fill('#ffffff');
          p.ellipse(sensorPos.x - 6, sensorPos.y - 11, 6); 
          p.fill('#2a2a32');
          p.rect(sensorPos.x - 9, sensorPos.y + 4, 6, 12);  
        }

        p.fill('#ffffff');
        p.noStroke();
        p.textSize(13);
        p.text(`Target Distance: ${Math.round(distance)} cm`, 20, 30);
        p.text(`Target Angle: ${Math.round(angleToObstacle)} deg`, 20, 50);
        
        p.textAlign(p.RIGHT);
        if (isDetected) {
          p.fill('#dc2626');
          p.text('SIGNAL STATUS: OBJECT DETECTED', p.width - 20, 30);
        } else {
          p.fill('#666673');
          p.text('SIGNAL STATUS: SCANNING', p.width - 20, 30);
        }
        p.textAlign(p.LEFT);
      };

      p.mousePressed = () => {
        let d = p.dist(p.mouseX, p.mouseY, obstacle.x, obstacle.y);
        if (d < obstacle.radius) obstacle.isDragging = true;
      };
      p.mouseDragged = () => {
        if (obstacle.isDragging) {
          obstacle.x = p.constrain(p.mouseX, 0, p.width);
          obstacle.y = p.constrain(p.mouseY, 0, p.height);
        }
      };
      p.mouseReleased = () => { obstacle.isDragging = false; };
    };

    p5Instance = new p5(sketch, container);
    
    return () => {
      isMounted = false;
      if (p5Instance) p5Instance.remove();
      if (container) container.innerHTML = '';
    };
  }, []); 

  return (
    <div ref={containerRef} style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ background: '#16161a', padding: '20px', borderRadius: '8px', border: '1px solid #2a2a32', display: 'flex', gap: '30px', alignItems: 'center', flexWrap: 'wrap' }}>
        <div style={{ flex: '1', minWidth: '200px' }}>
          <label style={{ fontSize: '12px', color: '#aaabb8', display: 'block', marginBottom: '6px', fontWeight: 'bold', textTransform: 'uppercase' }}>Sensor Profile</label>
          <div style={{ display: 'flex', gap: '6px' }}>
            {['Ultrasonic', 'LiDAR', 'IR Long Range'].map(type => (
              <button 
                key={type} onClick={() => handleSensorChange(type)}
                style={{
                  flex: '1', padding: '8px 12px', borderRadius: '4px', border: 'none', cursor: 'pointer', fontSize: '12px', fontWeight: 'bold',
                  backgroundColor: sensorType === type ? '#2563eb' : '#2a2a32', color: '#ffffff'
                }}
              >
                {type.split(' ')[0]}
              </button>
            ))}
          </div>
        </div>

        <div style={{ flex: '1', minWidth: '150px' }}>
          <label style={{ fontSize: '12px', color: '#aaabb8', display: 'block', marginBottom: '4px', fontWeight: 'bold', textTransform: 'uppercase' }}>Field of View: {fov} deg</label>
          <input type="range" min="1" max="120" value={fov} onChange={(e) => { setFov(Number(e.target.value)); setSensorType('Custom'); }} style={{ width: '100%' }} />
        </div>

        <div style={{ flex: '1', minWidth: '150px' }}>
          <label style={{ fontSize: '12px', color: '#aaabb8', display: 'block', marginBottom: '4px', fontWeight: 'bold', textTransform: 'uppercase' }}>Max Range: {range} cm</label>
          <input type="range" min="60" max="380" value={range} onChange={(e) => { setRange(Number(e.target.value)); setSensorType('Custom'); }} style={{ width: '100%' }} />
        </div>
      </div>

      <div style={{ border: '1px solid #2a2a32', borderRadius: '8px', overflow: 'hidden', backgroundColor: '#121216', width: '100%' }}>
        <div style={{ backgroundColor: '#16161a', padding: '10px 20px', fontSize: '11px', color: '#aaabb8', fontWeight: 'bold', letterSpacing: '0.5px', borderBottom: '1px solid #2a2a32' }}>
          LIVE RANGE TRACKING CONSOLE
        </div>
        <div ref={canvasRef} style={{ width: '100%' }}></div>
      </div>
    </div>
  );
}

/* ==========================================================================
   MODULE 2: PWM MOTOR DUTY CYCLE
   ========================================================================== */
function PwmModule() {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const [dutyCycle, setDutyCycle] = useState(50);
  const [frequency, setFrequency] = useState(2.0);

  const runtimeProps = useRef({ dutyCycle, frequency });
  useEffect(() => { runtimeProps.current = { dutyCycle, frequency }; }, [dutyCycle, frequency]);

  useEffect(() => {
    let isMounted = true;
    const container = canvasRef.current;
    if (!container) return;
    container.innerHTML = '';
    let p5Instance;

    const sketch = (p) => {
      let motorRotation = 0;

      p.setup = () => {
        if (!isMounted) { p.noLoop(); p.remove(); return; }
        const width = containerRef.current ? containerRef.current.offsetWidth : 900;
        p.createCanvas(width, 350);
      };

      p.windowResized = () => {
        const width = containerRef.current ? containerRef.current.offsetWidth : 900;
        p.resizeCanvas(width, 350);
      };

      p.draw = () => {
        const { dutyCycle: currentDuty, frequency: currentFreq } = runtimeProps.current;
        p.background('#121216');

        p.stroke('#1e1e24');
        p.strokeWeight(1);
        for (let i = 0; i < p.width; i += 50) p.line(i, 0, i, p.height);
        for (let i = 0; i < p.height; i += 50) p.line(0, i, p.width, i);

        let graphRightBoundary = p.width * 0.65;
        p.stroke('#2a2a32');
        p.strokeWeight(2);
        p.line(graphRightBoundary, 0, graphRightBoundary, p.height);

        p.stroke('#2563eb');
        p.strokeWeight(3);
        p.noFill();
        
        let startX = 40;
        let endX = graphRightBoundary - 40;
        let totalGraphWidth = endX - startX;
        let baselineY = 240;
        let highRailY = 80;

        p.beginShape();
        for (let x = startX; x <= endX; x++) {
          let progress = (x - startX) / totalGraphWidth;
          let currentCyclePosition = (progress * currentFreq * 3.0) % 1.0;
          let currentSignalState = currentCyclePosition < (currentDuty / 100) ? highRailY : baselineY;
          
          if (x > startX) {
            let prevProgress = (x - 1 - startX) / totalGraphWidth;
            let prevCyclePosition = (prevProgress * currentFreq * 3.0) % 1.0;
            let prevSignalState = prevCyclePosition < (currentDuty / 100) ? highRailY : baselineY;
            if (prevSignalState !== currentSignalState) {
              p.vertex(x, prevSignalState);
            }
          }
          p.vertex(x, currentSignalState);
        }
        p.endShape();

        p.noStroke();
        p.fill('#ffffff');
        p.textSize(11);
        p.text('5.0 V (HIGH)', startX, highRailY - 10);
        p.text('0.0 V (LOW)', startX, baselineY + 18);

        let motorCenterX = graphRightBoundary + (p.width - graphRightBoundary) / 2;
        let motorCenterY = p.height / 2;
        
        let speedFactor = (currentDuty / 100) * 0.25;
        motorRotation += speedFactor;

        p.push();
        p.translate(motorCenterX, motorCenterY);
        p.rotate(motorRotation);
        
        p.stroke('#aaabb8');
        p.strokeWeight(3);
        p.fill('#16161a');
        p.ellipse(0, 0, 110, 110);
        
        p.fill('#2563eb');
        p.noStroke();
        p.rect(-6, -50, 12, 100, 2);
        p.rect(-50, -6, 100, 12, 2);
        
        p.fill('#ffffff');
        p.ellipse(0, 0, 20, 20);
        p.pop();

        p.fill('#ffffff');
        p.textAlign(p.CENTER);
        p.textSize(12);
        p.text(`Velocity: ${Math.round((currentDuty / 100) * 3000)} RPM`, motorCenterX, p.height - 35);
        p.textAlign(p.LEFT);
      };
    };

    p5Instance = new p5(sketch, container);
    
    return () => {
      isMounted = false;
      if (p5Instance) p5Instance.remove();
      if (container) container.innerHTML = '';
    };
  }, []);

  const averageVoltage = (5.0 * (dutyCycle / 100)).toFixed(2);

  return (
    <div ref={containerRef} style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ background: '#16161a', padding: '20px', borderRadius: '8px', border: '1px solid #2a2a32', display: 'flex', gap: '30px', alignItems: 'center', flexWrap: 'wrap' }}>
        <div style={{ flex: '1', minWidth: '180px' }}>
          <label style={{ fontSize: '12px', color: '#aaabb8', display: 'block', marginBottom: '4px', fontWeight: 'bold', textTransform: 'uppercase' }}>Duty Cycle: {dutyCycle}%</label>
          <input type="range" min="0" max="100" value={dutyCycle} onChange={(e) => setDutyCycle(Number(e.target.value))} style={{ width: '100%' }} />
        </div>

        <div style={{ flex: '1', minWidth: '180px' }}>
          <label style={{ fontSize: '12px', color: '#aaabb8', display: 'block', marginBottom: '4px', fontWeight: 'bold', textTransform: 'uppercase' }}>Signal Frequency: {frequency} Hz</label>
          <input type="range" min="0.1" max="10.0" step="0.1" value={frequency} onChange={(e) => setFrequency(parseFloat(e.target.value))} style={{ width: '100%' }} />
        </div>

        <div style={{ background: '#0f0f12', padding: '12px 25px', borderRadius: '6px', border: '1px solid #2a2a32' }}>
          <div style={{ fontSize: '11px', color: '#aaabb8', textTransform: 'uppercase', fontWeight: '600', marginBottom: '2px' }}>Effective Integrator Output</div>
          <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#2563eb' }}>{averageVoltage} VDC</div>
        </div>
      </div>

      <div style={{ border: '1px solid #2a2a32', borderRadius: '8px', overflow: 'hidden', backgroundColor: '#121216', width: '100%' }}>
        <div style={{ backgroundColor: '#16161a', padding: '10px 20px', fontSize: '11px', color: '#aaabb8', fontWeight: 'bold', letterSpacing: '0.5px', borderBottom: '1px solid #2a2a32' }}>
          OSCILLOSCOPE WAVEFORM & PHYSICAL ACTUATION MONITOR
        </div>
        <div ref={canvasRef} style={{ width: '100%' }}></div>
      </div>
    </div>
  );
}

/* ==========================================================================
   MODULE 3: ROBOT KINEMATICS (FORWARD & INVERSE KINEMATICS SIMULATOR)
   ========================================================================== */
function KinematicsModule() {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const [theta1, setTheta1] = useState(45);
  const [theta2, setTheta2] = useState(45);

  const runtimeProps = useRef({ theta1, theta2 });
  useEffect(() => {
    runtimeProps.current = { theta1, theta2 };
  }, [theta1, theta2]);

  useEffect(() => {
    let isMounted = true;
    const container = canvasRef.current;
    if (!container) return;
    container.innerHTML = '';
    let p5Instance;
    
    const sketch = (p) => {
      let len1 = 120;
      let len2 = 100;
      let draggedNode = 'none'; // 'none', 'elbow', or 'ee'

      // Helper function to normalize angles within [-180, 180] degrees
      const normDeg = (deg) => {
        while (deg > 180) deg -= 360;
        while (deg < -180) deg += 360;
        return deg;
      };

      p.setup = () => {
        if (!isMounted) { p.noLoop(); p.remove(); return; }
        const width = containerRef.current ? containerRef.current.offsetWidth : 900;
        p.createCanvas(width, 400);
      };

      p.windowResized = () => {
        const width = containerRef.current ? containerRef.current.offsetWidth : 900;
        p.resizeCanvas(width, 400);
      };

      p.draw = () => {
        const { theta1: currentT1, theta2: currentT2 } = runtimeProps.current;
        p.background('#121216');
        
        let ox = p.width / 2;
        let oy = p.height - 80;

        // Draw coordinate grid system
        p.stroke('#1e1e24');
        p.strokeWeight(1);
        for (let i = 0; i < p.width; i += 40) p.line(i, 0, i, p.height);
        for (let i = 0; i < p.height; i += 40) p.line(0, i, p.width, i);

        // Forward Kinematics calculation for rendering positions
        let r1 = p.radians(-currentT1);
        let r2 = p.radians(-currentT1 - currentT2);

        let jx = ox + len1 * p.cos(r1);
        let jy = oy + len1 * p.sin(r1);
        let ex = jx + len2 * p.cos(r2);
        let ey = jy + len2 * p.sin(r2);

        // Hover states calculation
        let dToElbow = p.dist(p.mouseX, p.mouseY, jx, jy);
        let dToEE = p.dist(p.mouseX, p.mouseY, ex, ey);
        let hoverElbow = dToElbow < 15;
        let hoverEE = dToEE < 15;

        // Set interactive pointer styles
        if (hoverElbow || hoverEE || draggedNode !== 'none') {
          p.cursor(p.HAND);
        } else {
          p.cursor(p.ARROW);
        }

        // Draw work envelope boundaries
        p.noFill();
        p.stroke('rgba(37, 99, 235, 0.05)');
        p.strokeWeight(2);
        p.ellipse(ox, oy, (len1 + len2) * 2);
        p.stroke('rgba(239, 68, 68, 0.03)');
        p.ellipse(ox, oy, Math.abs(len1 - len2) * 2);

        // Draw shoulder base fixture
        p.fill('#16161a');
        p.stroke('#3e3e4a');
        p.strokeWeight(3);
        p.rect(ox - 30, oy, 60, 30, 4);

        // Draw Link 1 (Shoulder to Elbow)
        p.stroke('#2563eb');
        p.strokeWeight(12);
        p.line(ox, oy, jx, jy);

        // Draw Link 2 (Elbow to End-Effector)
        p.stroke('#10b981');
        p.strokeWeight(8);
        p.line(jx, jy, ex, ey);

        // Draw Origin Node
        p.fill('#ffffff');
        p.stroke('#121216');
        p.strokeWeight(2);
        p.ellipse(ox, oy, 16);

        // Draw Elbow Joint Node with responsive visual scaling on interaction
        if (hoverElbow || draggedNode === 'elbow') {
          p.fill('#2563eb');
          p.stroke('#ffffff');
          p.strokeWeight(2);
          p.ellipse(jx, jy, 20);
        } else {
          p.fill('#ffffff');
          p.stroke('#121216');
          p.strokeWeight(2);
          p.ellipse(jx, jy, 14);
        }
        
        // Draw End-Effector Target Node with responsive visual scaling on interaction
        if (hoverEE || draggedNode === 'ee') {
          p.fill('#ef4444');
          p.stroke('#ffffff');
          p.strokeWeight(2);
          p.ellipse(ex, ey, 16);
        } else {
          p.fill('#ef4444');
          p.stroke('#121216');
          p.strokeWeight(2);
          p.ellipse(ex, ey, 10);
        }

        // Configuration Readouts Panel Overlay
        p.noStroke();
        p.fill('#ffffff');
        p.textSize(13);
        p.text(`End-Effector Target Coordinate:`, 20, 35);
        p.fill('#10b981');
        p.text(`X: ${(ex - ox).toFixed(1)} mm`, 20, 55);
        p.text(`Y: ${(oy - ey).toFixed(1)} mm`, 20, 75);

        p.fill('#666673');
        p.textSize(11);
        p.text('Interactive Canvas: Drag joints directly to solve tracking states', 20, p.height - 20);
      };

      p.mousePressed = () => {
        let ox = p.width / 2;
        let oy = p.height - 80;
        
        let r1 = p.radians(-runtimeProps.current.theta1);
        let r2 = p.radians(-runtimeProps.current.theta1 - runtimeProps.current.theta2);

        let jx = ox + len1 * p.cos(r1);
        let jy = oy + len1 * p.sin(r1);
        let ex = jx + len2 * p.cos(r2);
        let ey = jy + len2 * p.sin(r2);

        if (p.dist(p.mouseX, p.mouseY, ex, ey) < 15) {
          draggedNode = 'ee';
        } else if (p.dist(p.mouseX, p.mouseY, jx, jy) < 15) {
          draggedNode = 'elbow';
        }
      };

      p.mouseDragged = () => {
        if (draggedNode === 'none') return;

        let ox = p.width / 2;
        let oy = p.height - 80;
        let tx = p.mouseX;
        let ty = p.mouseY;

        if (draggedNode === 'elbow') {
          // Direct manipulation tracking for Link 1 absolute rotation (Theta 1)
          let dx = tx - ox;
          let dy = ty - oy;
          let angleTarget = p.atan2(dy, dx);
          let calculatedT1 = normDeg(-p.degrees(angleTarget));
          
          let constrainedT1 = p.constrain(calculatedT1, 0, 180);
          setTheta1(Math.round(constrainedT1));
          runtimeProps.current.theta1 = constrainedT1;

        } else if (draggedNode === 'ee') {
          // Analytical Analytical Geometric Inverse Kinematics Solver
          let dx = tx - ox;
          let dy = ty - oy;
          let d = p.sqrt(dx * dx + dy * dy);

          // Bound coordinates within structural limitations of the linkages
          d = p.constrain(d, Math.abs(len1 - len2) + 0.1, len1 + len2 - 0.1);

          let targetAngle = p.atan2(dy, dx);
          
          // Law of Cosines mapping equations
          let cosAlpha = (len1 * len1 + d * d - len2 * len2) / (2 * len1 * d);
          let alpha = p.acos(p.constrain(cosAlpha, -1, 1));

          let cosGamma = (len1 * len1 + len2 * len2 - d * d) / (2 * len1 * len2);
          let gamma = p.acos(p.constrain(cosGamma, -1, 1));

          // Solution Pair Configuration Array (Elbow-Up vs Elbow-Down configurations)
          let r1_A = targetAngle - alpha;
          let r2_A = r1_A + (p.PI - gamma);
          let t1_A = normDeg(-p.degrees(r1_A));
          let t2_A = normDeg(-p.degrees(r2_A - r1_A));

          let r1_B = targetAngle + alpha;
          let r2_B = r1_B - (p.PI - gamma);
          let t1_B = normDeg(-p.degrees(r1_B));
          let t2_B = normDeg(-p.degrees(r2_B - r1_B));

          // Calculate closest path configuration delta to prevent physical snap-flipping
          let currentT1 = runtimeProps.current.theta1;
          let currentT2 = runtimeProps.current.theta2;

          let deltaA = Math.abs(normDeg(t1_A - currentT1)) + Math.abs(normDeg(t2_A - currentT2));
          let deltaB = Math.abs(normDeg(t1_B - currentT1)) + Math.abs(normDeg(t2_B - currentT2));

          let finalT1 = deltaA < deltaB ? t1_A : t1_B;
          let finalT2 = deltaA < deltaB ? t2_A : t2_B;

          // Standard limits for mechanical linkage structures
          finalT1 = p.constrain(finalT1, 0, 180);
          finalT2 = p.constrain(finalT2, -180, 180);

          setTheta1(Math.round(finalT1));
          setTheta2(Math.round(finalT2));
          runtimeProps.current.theta1 = finalT1;
          runtimeProps.current.theta2 = finalT2;
        }
      };

      p.mouseReleased = () => {
        draggedNode = 'none';
      };
    };

    p5Instance = new p5(sketch, container);
    
    return () => {
      isMounted = false;
      if (p5Instance) p5Instance.remove();
      if (container) container.innerHTML = '';
    };
  }, []);

  return (
    <div ref={containerRef} style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Parameter Control Panel */}
      <div style={{ background: '#16161a', padding: '20px', borderRadius: '8px', border: '1px solid #2a2a32', display: 'flex', gap: '30px', alignItems: 'center', flexWrap: 'wrap' }}>
        <div style={{ flex: '1', minWidth: '180px' }}>
          <label style={{ fontSize: '12px', color: '#aaabb8', display: 'block', marginBottom: '6px', fontWeight: 'bold', textTransform: 'uppercase' }}>
            Shoulder Angle (Θ1): {theta1}°
          </label>
          <input 
            type="range" 
            min="0" 
            max="180" 
            value={theta1} 
            onChange={(e) => setTheta1(Number(e.target.value))} 
            style={{ width: '100%', cursor: 'pointer' }} 
          />
        </div>

        <div style={{ flex: '1', minWidth: '180px' }}>
          <label style={{ fontSize: '12px', color: '#aaabb8', display: 'block', marginBottom: '6px', fontWeight: 'bold', textTransform: 'uppercase' }}>
            Elbow Angle (Θ2): {theta2}°
          </label>
          <input 
            type="range" 
            min="-180" 
            max="180" 
            value={theta2} 
            onChange={(e) => setTheta2(Number(e.target.value))} 
            style={{ width: '100%', cursor: 'pointer' }} 
          />
        </div>

        <div style={{ background: '#0f0f12', padding: '12px 20px', borderRadius: '6px', border: '1px solid #2a2a32', minWidth: '220px' }}>
          <div style={{ fontSize: '10px', color: '#666673', textTransform: 'uppercase', fontWeight: '700', marginBottom: '2px' }}>
            Mathematical Link State
          </div>
          <div style={{ fontSize: '13px', color: '#aaabb8' }}>
            Link lengths: <span style={{ color: '#2563eb', fontWeight: 'bold' }}>120mm</span> / <span style={{ color: '#10b981', fontWeight: 'bold' }}>100mm</span>
          </div>
        </div>
      </div>

      {/* Render Viewport */}
      <div style={{ border: '1px solid #2a2a32', borderRadius: '8px', overflow: 'hidden', backgroundColor: '#121216', width: '100%' }}>
        <div style={{ backgroundColor: '#16161a', padding: '10px 20px', fontSize: '11px', color: '#aaabb8', fontWeight: 'bold', letterSpacing: '0.5px', borderBottom: '1px solid #2a2a32' }}>
          KINEMATICS VECTOR ENGINE VIEWPORT
        </div>
        <div ref={canvasRef} style={{ width: '100%', display: 'block' }}></div>
      </div>

      {/* Analytical Concepts Informational Grid Card */}
      <div style={{ background: '#16161a', border: '1px solid #2a2a32', padding: '20px', borderRadius: '8px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
        <div>
          <h5 style={{ margin: '0 0 6px 0', color: '#2563eb', fontSize: '13px', fontWeight: '700', textTransform: 'uppercase' }}>Forward Kinematics (FK)</h5>
          <p style={{ margin: '0', color: '#aaabb8', fontSize: '12px', lineHeight: '1.5' }}>
            Computes the precise structural spatial profile coordinate position (X, Y) of the end-effector from known rotary linkage joint values (theta_1, theta_2).
          </p>
        </div>
        <div>
          <h5 style={{ margin: '0 0 6px 0', color: '#10b981', fontSize: '13px', fontWeight: '700', textTransform: 'uppercase' }}>Inverse Kinematics (IK)</h5>
          <p style={{ margin: '0', color: '#aaabb8', fontSize: '12px', lineHeight: '1.5' }}>
            Triggers when you drag the red end-effector. It reverse-solves the geometry configurations using trigonometric cosine equations to match spatial positions back into exact rotary parameters.
          </p>
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
   MODULE 4: MECHANICAL ADVANTAGE & GEAR RATIOS
   ========================================================================== */
function GearRatiosModule() {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const [ratio, setRatio] = useState(2);
  const inputRPM = 120;

  const runtimeProps = useRef({ ratio });
  useEffect(() => { runtimeProps.current = { ratio }; }, [ratio]);

  useEffect(() => {
    let isMounted = true;
    const container = canvasRef.current;
    if (!container) return;
    container.innerHTML = '';
    let p5Instance;
    
    const sketch = (p) => {
      let angleDrive = 0;
      let angleDriven = 0;

      p.setup = () => {
        if (!isMounted) { p.noLoop(); p.remove(); return; }
        const width = containerRef.current ? containerRef.current.offsetWidth : 900;
        p.createCanvas(width, 350);
      };

      p.windowResized = () => {
        const width = containerRef.current ? containerRef.current.offsetWidth : 900;
        p.resizeCanvas(width, 350);
      };

      p.draw = () => {
        const { ratio: currentRatio } = runtimeProps.current;
        p.background('#121216');

        let cx1 = p.width * 0.35;
        let cy = p.height / 2;

        let r1 = 50; 
        let r2 = r1 * currentRatio;

        let speed = p.radians(inputRPM / 60);
        angleDrive += speed;
        angleDriven -= (speed / currentRatio);

        p.push();
        p.translate(cx1, cy);
        p.rotate(angleDrive);
        p.stroke('#2563eb');
        p.strokeWeight(4);
        p.fill('#16161a');
        p.ellipse(0, 0, r1 * 2);
        p.strokeWeight(2);
        for(let a=0; a<360; a+=20) {
          p.line(0, 0, r1 * p.cos(p.radians(a)), r1 * p.sin(p.radians(a)));
        }
        p.pop();

        p.push();
        p.translate(cx1 + r1 + r2, cy); 
        p.rotate(angleDriven);
        p.stroke('#10b981');
        p.strokeWeight(4);
        p.fill('#16161a');
        p.ellipse(0, 0, r2 * 2);
        p.strokeWeight(2);
        for(let a=0; a<360; a+=(20 / currentRatio)) {
          p.line(0, 0, r2 * p.cos(p.radians(a)), r2 * p.sin(p.radians(a)));
        }
        p.pop();

        p.noStroke();
        p.fill('#ffffff');
        p.textSize(12);
        p.text(`Input Speed: ${inputRPM} RPM`, cx1 - 60, cy + r1 + 30);
        p.text(`Output Speed: ${Math.round(inputRPM / currentRatio)} RPM`, cx1 + r1 + r2 - 60, cy + r2 + 30);
      };
    };

    p5Instance = new p5(sketch, container);
    
    return () => {
      isMounted = false;
      if (p5Instance) p5Instance.remove();
      if (container) container.innerHTML = '';
    };
  }, []);

  return (
    <div ref={containerRef} style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ background: '#16161a', padding: '20px', borderRadius: '8px', border: '1px solid #2a2a32', display: 'flex', gap: '30px', alignItems: 'center', flexWrap: 'wrap' }}>
        <div style={{ flex: '1', minWidth: '200px' }}>
          <label style={{ fontSize: '12px', color: '#aaabb8', display: 'block', marginBottom: '8px', fontWeight: 'bold', textTransform: 'uppercase' }}>Select Gear Reduction Ratio</label>
          <div style={{ display: 'flex', gap: '8px' }}>
            {[1, 2, 3, 4].map(r => (
              <button 
                key={r} onClick={() => setRatio(r)}
                style={{
                  flex: '1', padding: '10px', borderRadius: '4px', border: 'none', cursor: 'pointer', fontSize: '13px', fontWeight: 'bold',
                  backgroundColor: ratio === r ? '#2563eb' : '#2a2a32', color: '#ffffff'
                }}
              >
                {r}:1 Ratio
              </button>
            ))}
          </div>
        </div>
      </div>
      <div style={{ border: '1px solid #2a2a32', borderRadius: '8px', overflow: 'hidden', backgroundColor: '#121216', width: '100%' }}>
        <div style={{ backgroundColor: '#16161a', padding: '10px 20px', fontSize: '11px', color: '#aaabb8', fontWeight: 'bold' }}>
          VELOCITY VS TORQUE ROTATIONAL ENGINE
        </div>
        <div ref={canvasRef} style={{ width: '100%' }}></div>
      </div>
    </div>
  );
}

/* ==========================================================================
   MODULE 5: LOCALIZATION & ODOMETRY DRIFT
   ========================================================================== */
function OdometryDriftModule() {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const [driftFactor, setDriftFactor] = useState(5);

  const runtimeProps = useRef({ driftFactor });
  useEffect(() => { runtimeProps.current = { driftFactor }; }, [driftFactor]);

  useEffect(() => {
    let isMounted = true;
    const container = canvasRef.current;
    if (!container) return;
    container.innerHTML = '';
    let p5Instance;
    
    const sketch = (p) => {
      let robotX = 50;
      let calculatedX = 50;

      p.setup = () => {
        if (!isMounted) { p.noLoop(); p.remove(); return; }
        const width = containerRef.current ? containerRef.current.offsetWidth : 900;
        p.createCanvas(width, 300);
      };

      p.windowResized = () => {
        const width = containerRef.current ? containerRef.current.offsetWidth : 900;
        p.resizeCanvas(width, 300);
      };

      p.draw = () => {
        const { driftFactor: currentDrift } = runtimeProps.current;
        p.background('#121216');

        p.stroke('#2a2a32');
        p.line(0, 200, p.width, 200);

        robotX += 2;
        calculatedX += 2 * (1 + currentDrift / 100);

        if (robotX > p.width) {
          robotX = 50;
          calculatedX = 50;
        }

        p.noStroke();
        p.fill('rgba(37, 99, 235, 0.4)');
        p.rect(calculatedX - 20, 120, 40, 25, 4);
        p.fill('#ffffff');
        p.textSize(10);
        p.text("Estimated", calculatedX - 22, 110);

        p.fill('#ef4444');
        p.rect(robotX - 20, 160, 40, 25, 4);
        p.fill('#ffffff');
        p.text("Actual", robotX - 15, 153);
        
        p.fill('#000');
        p.ellipse(robotX - 10, 185, 12);
        p.ellipse(robotX + 10, 185, 12);
        p.ellipse(calculatedX - 10, 145, 12);
        p.ellipse(calculatedX + 10, 145, 12);

        p.stroke('#d97706');
        p.strokeWeight(2);
        p.line(robotX, 172, calculatedX, 132);
        
        p.noStroke();
        p.fill('#d97706');
        p.textSize(12);
        p.text(`Accumulated Tracking Error (Drift Delta): ${Math.round(Math.abs(calculatedX - robotX))} cm`, 30, 40);
      };
    };

    p5Instance = new p5(sketch, container);
    
    return () => {
      isMounted = false;
      if (p5Instance) p5Instance.remove();
      if (container) container.innerHTML = '';
    };
  }, []);

  return (
    <div ref={containerRef} style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ background: '#16161a', padding: '20px', borderRadius: '8px', border: '1px solid #2a2a32' }}>
        <label style={{ fontSize: '12px', color: '#aaabb8', display: 'block', marginBottom: '4px', fontWeight: 'bold', textTransform: 'uppercase' }}>Wheel Slippage Factor: {driftFactor}%</label>
        <input type="range" min="0" max="25" value={driftFactor} onChange={(e) => setDriftFactor(Number(e.target.value))} style={{ width: '100%' }} />
      </div>
      <div style={{ border: '1px solid #2a2a32', borderRadius: '8px', overflow: 'hidden', backgroundColor: '#121216', width: '100%' }}>
        <div style={{ backgroundColor: '#16161a', padding: '10px 20px', fontSize: '11px', color: '#aaabb8', fontWeight: 'bold' }}>
          REAL-TIME ENCODER DECOUPLING PATH MONITOR
        </div>
        <div ref={canvasRef} style={{ width: '100%' }}></div>
      </div>
    </div>
  );
}

/* ==========================================================================
   MODULE 6: OPEN-LOOP VS. CLOSED-LOOP SYSTEMS
   ========================================================================== */
function ControlLoopsModule() {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const [isClosedLoop, setIsClosedLoop] = useState(false);
  const [disturbance, setDisturbance] = useState(40);

  const runtimeProps = useRef({ isClosedLoop, disturbance });
  useEffect(() => { runtimeProps.current = { isClosedLoop, disturbance }; }, [isClosedLoop, disturbance]);

  useEffect(() => {
    let isMounted = true;
    const container = canvasRef.current;
    if (!container) return;
    container.innerHTML = '';
    let p5Instance;
    
    const sketch = (p) => {
      let graphPoints = [];
      let timeStep = 0;

      p.setup = () => {
        if (!isMounted) { p.noLoop(); p.remove(); return; }
        const width = containerRef.current ? containerRef.current.offsetWidth : 900;
        p.createCanvas(width, 350);
      };

      p.windowResized = () => {
        const width = containerRef.current ? containerRef.current.offsetWidth : 900;
        p.resizeCanvas(width, 350);
      };

      p.draw = () => {
        const { isClosedLoop: currentClosed, disturbance: currentDist } = runtimeProps.current;
        p.background('#121216');

        let targetY = 150;
        
        p.stroke('#666673');
        p.strokeWeight(1);
        p.line(0, targetY, p.width, targetY);
        p.noStroke();
        p.fill('#666673');
        p.textSize(11);
        p.text("Target Position Setpoint", 20, targetY - 8);

        timeStep += 1;
        let baseValue = targetY;
        let appliedLoad = (timeStep > 150 && timeStep < 350) ? currentDist : 0;
        
        let currentSystemOutput;
        if (!currentClosed) {
          currentSystemOutput = baseValue + appliedLoad;
        } else {
          let compensation = appliedLoad > 0 ? (appliedLoad * p.exp(-(timeStep - 150)/15)) : 0;
          currentSystemOutput = baseValue + compensation;
        }

        graphPoints.push({x: p.width - 150, y: currentSystemOutput});
        if(graphPoints.length > 500) graphPoints.shift();

        p.stroke(currentClosed ? '#10b981' : '#d97706');
        p.strokeWeight(3);
        p.noFill();
        p.beginShape();
        for(let i=0; i<graphPoints.length; i++) {
          let xPos = graphPoints[i].x - (graphPoints.length - i);
          p.vertex(xPos, graphPoints[i].y);
        }
        p.endShape();

        if (timeStep > 500) timeStep = 0;

        p.noStroke();
        p.fill('#ffffff');
        p.textSize(13);
        p.text(`System Tracking Deviation: ${Math.round(Math.abs(currentSystemOutput - targetY))} mm`, 20, 40);
      };
    };

    p5Instance = new p5(sketch, container);
    
    return () => {
      isMounted = false;
      if (p5Instance) p5Instance.remove();
      if (container) container.innerHTML = '';
    };
  }, []);

  return (
    <div ref={containerRef} style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ background: '#16161a', padding: '25px', borderRadius: '8px', border: '1px solid #2a2a32', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px' }}>
        <div style={{ flex: '1', minWidth: '220px' }}>
          <label style={{ fontSize: '12px', color: '#aaabb8', display: 'block', marginBottom: '4px', fontWeight: 'bold', textTransform: 'uppercase' }}>External Disturbance Force (Slope/Load): {disturbance} N</label>
          <input type="range" min="10" max="100" value={disturbance} onChange={(e) => setDisturbance(Number(e.target.value))} style={{ width: '100%' }} />
        </div>
        <button 
          onClick={() => setIsClosedLoop(!isClosedLoop)}
          style={{
            padding: '12px 24px', borderRadius: '6px', border: 'none', cursor: 'pointer', fontWeight: 'bold', fontSize: '14px',
            backgroundColor: isClosedLoop ? '#10b981' : '#d97706', color: '#ffffff'
          }}
        >
          Active Controller: {isClosedLoop ? 'CLOSED-LOOP (Error-Correcting Feedback)' : 'OPEN-LOOP (Blind Command System)'}
        </button>
      </div>

      <div style={{ border: '1px solid #2a2a32', borderRadius: '8px', overflow: 'hidden', backgroundColor: '#121216', width: '100%' }}>
        <div style={{ backgroundColor: '#16161a', padding: '10px 20px', fontSize: '11px', color: '#aaabb8', fontWeight: 'bold' }}>
          REAL-TIME SIGNAL DEVIATION LOGGER
        </div>
        <div ref={canvasRef} style={{ width: '100%' }}></div>
      </div>
    </div>
  );
}

/* ==========================================================================
   MODULE 7: PID TUNING & STABILITY
   ========================================================================== */
function PidTuningModule() {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const [kp, setKp] = useState(2.5);
  const [ki, setKi] = useState(0.05);
  const [kd, setKd] = useState(12.0);

  const runtimeProps = useRef({ kp, ki, kd });
  useEffect(() => { runtimeProps.current = { kp, ki, kd }; }, [kp, ki, kd]);

  useEffect(() => {
    let isMounted = true;
    const container = canvasRef.current;
    if (!container) return;
    container.innerHTML = '';
    let p5Instance;

    const sketch = (p) => {
      let history = [];
      let currentY = 250;
      let targetY = 150;
      let velocity = 0;
      let integral = 0;
      let prevError = 0;

      let lastKp = null;
      let lastKi = null;
      let lastKd = null;

      p.setup = () => {
        if (!isMounted) { p.noLoop(); p.remove(); return; }
        const width = containerRef.current ? containerRef.current.offsetWidth : 900;
        p.createCanvas(width, 350);
        for(let i=0; i<300; i++) history.push(currentY);
      };

      p.windowResized = () => {
        const width = containerRef.current ? containerRef.current.offsetWidth : 900;
        p.resizeCanvas(width, 350);
      };

      p.draw = () => {
        const { kp: pGain, ki: iGain, kd: dGain } = runtimeProps.current;

        if (lastKp === null) {
          lastKp = pGain; lastKi = iGain; lastKd = dGain;
        }

        if (pGain !== lastKp || iGain !== lastKi || dGain !== lastKd) {
          currentY = 250; velocity = 0; integral = 0; prevError = 0;
          history = [];
          for(let i=0; i<300; i++) history.push(currentY);
          lastKp = pGain; lastKi = iGain; lastKd = dGain;
        }

        p.background('#121216');

        let error = targetY - currentY;
        integral += error;
        integral = p.constrain(integral, -200, 200); 
        let derivative = error - prevError;
        prevError = error;

        let force = (error * pGain * 0.1) + (integral * iGain * 0.1) + (derivative * dGain * 0.1);
        velocity += force;
        velocity *= 0.88; 
        currentY += velocity;

        history.push(currentY);
        if (history.length > p.width - 200) history.shift();

        p.stroke('#666673');
        p.strokeWeight(1);
        p.line(50, targetY, p.width - 150, targetY);

        p.noFill();
        p.stroke('#2563eb');
        p.strokeWeight(3);
        p.beginShape();
        for(let i=0; i<history.length; i++) {
          p.vertex(50 + i, history[i]);
        }
        p.endShape();

        let blockX = p.width - 100;
        p.stroke('#2a2a32');
        p.strokeWeight(2);
        p.line(blockX, 50, blockX, 300);
        
        p.fill('#10b981');
        p.noStroke();
        p.ellipse(blockX, targetY, 14);
        
        p.fill('#ef4444');
        p.rect(blockX - 20, currentY - 10, 40, 20, 3);
      };
    };

    p5Instance = new p5(sketch, container);

    return () => {
      isMounted = false;
      if (p5Instance) p5Instance.remove();
      if (container) container.innerHTML = '';
    };
  }, []);

  return (
    <div ref={containerRef} style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ background: '#16161a', padding: '20px', borderRadius: '8px', border: '1px solid #2a2a32', display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
        <div style={{ flex: '1', minWidth: '150px' }}>
          <label style={{ fontSize: '12px', color: '#aaabb8', display: 'block', marginBottom: '4px', fontWeight: 'bold' }}>Proportional Gain (Kp): {kp}</label>
          <input type="range" min="0" max="10" step="0.1" value={kp} onChange={(e) => setKp(Number(e.target.value))} style={{ width: '100%' }} />
        </div>
        <div style={{ flex: '1', minWidth: '150px' }}>
          <label style={{ fontSize: '12px', color: '#aaabb8', display: 'block', marginBottom: '4px', fontWeight: 'bold' }}>Integral Gain (Ki): {ki}</label>
          <input type="range" min="0" max="0.5" step="0.01" value={ki} onChange={(e) => setKi(Number(e.target.value))} style={{ width: '100%' }} />
        </div>
        <div style={{ flex: '1', minWidth: '150px' }}>
          <label style={{ fontSize: '12px', color: '#aaabb8', display: 'block', marginBottom: '4px', fontWeight: 'bold' }}>Derivative Gain (Kd): {kd}</label>
          <input type="range" min="0" max="30" step="0.5" value={kd} onChange={(e) => setKd(Number(e.target.value))} style={{ width: '100%' }} />
        </div>
      </div>
      <div style={{ border: '1px solid #2a2a32', borderRadius: '8px', overflow: 'hidden', backgroundColor: '#121216' }}>
        <div style={{ backgroundColor: '#16161a', padding: '10px 20px', fontSize: '11px', color: '#aaabb8', fontWeight: 'bold' }}>STEP RESPONSE GRAPHICAL SYSTEM MONITOR</div>
        <div ref={canvasRef}></div>
      </div>
    </div>
  );
}

/* ==========================================================================
   MODULE 8: DIFFERENTIAL DRIVE STEERING
   ========================================================================== */
function DiffDriveModule() {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const [vLeft, setVLeft] = useState(4.0);
  const [vRight, setVRight] = useState(4.0);

  const runtimeProps = useRef({ vLeft, vRight });
  useEffect(() => { runtimeProps.current = { vLeft, vRight }; }, [vLeft, vRight]);

  useEffect(() => {
    let isMounted = true;
    const container = canvasRef.current;
    if (!container) return;
    container.innerHTML = '';
    let p5Instance;

    const sketch = (p) => {
      let x = 450;
      let y = 175;
      let heading = 0;
      let trail = [];
      const wheelTrack = 40; 

      p.setup = () => {
        if (!isMounted) { p.noLoop(); p.remove(); return; }
        const width = containerRef.current ? containerRef.current.offsetWidth : 900;
        p.createCanvas(width, 350);
        x = width / 2;
      };

      p.windowResized = () => {
        const width = containerRef.current ? containerRef.current.offsetWidth : 900;
        p.resizeCanvas(width, 350);
      };

      p.draw = () => {
        const { vLeft: vl, vRight: vr } = runtimeProps.current;
        p.background('#121216');

        let linearV = (vl + vr) / 2;
        let angularV = (vl - vr) / wheelTrack; 
        
        heading += angularV;
        x += linearV * p.cos(heading);
        y += linearV * p.sin(heading);

        if(x < 0) x = p.width; if(x > p.width) x = 0;
        if(y < 0) y = p.height; if(y > p.height) y = 0;

        trail.push({x, y});
        if(trail.length > 240) trail.shift();

        p.noFill();
        p.stroke('rgba(37, 99, 235, 0.5)');
        p.strokeWeight(2);
        p.beginShape();
        for(let pt of trail) p.vertex(pt.x, pt.y);
        p.endShape();

        p.push();
        p.translate(x, y);
        p.rotate(heading);
        
        p.fill('#16161a');
        p.stroke('#ffffff');
        p.strokeWeight(2);
        p.ellipse(0, 0, wheelTrack);
        
        p.fill('#ef4444');
        p.rect(0, -4, 16, 8); 

        p.fill('#2563eb');
        p.noStroke();
        p.rect(-10, -wheelTrack/2 - 4, 20, 6, 1); 
        p.rect(-10, wheelTrack/2, 20, 6, 1);  
        p.pop();
      };
    };

    p5Instance = new p5(sketch, container);

    return () => {
      isMounted = false;
      if (p5Instance) p5Instance.remove();
      if (container) container.innerHTML = '';
    };
  }, []);

  return (
    <div ref={containerRef} style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ background: '#16161a', padding: '20px', borderRadius: '8px', border: '1px solid #2a2a32', display: 'flex', gap: '30px', flexWrap: 'wrap' }}>
        <div style={{ flex: '1', minWidth: '180px' }}>
          <label style={{ fontSize: '12px', color: '#aaabb8', display: 'block', marginBottom: '4px', fontWeight: 'bold' }}>Left Wheel Speed (V_L): {vLeft} rad/s</label>
          <input type="range" min="-2" max="8" step="0.2" value={vLeft} onChange={(e) => setVLeft(Number(e.target.value))} style={{ width: '100%' }} />
        </div>
        <div style={{ flex: '1', minWidth: '180px' }}>
          <label style={{ fontSize: '12px', color: '#aaabb8', display: 'block', marginBottom: '4px', fontWeight: 'bold' }}>Right Wheel Speed (V_R): {vRight} rad/s</label>
          <input type="range" min="-2" max="8" step="0.2" value={vRight} onChange={(e) => setVRight(Number(e.target.value))} style={{ width: '100%' }} />
        </div>
      </div>
      <div style={{ border: '1px solid #2a2a32', borderRadius: '8px', overflow: 'hidden', backgroundColor: '#121216' }}>
        <div style={{ backgroundColor: '#16161a', padding: '10px 20px', fontSize: '11px', color: '#aaabb8', fontWeight: 'bold' }}>2D INDEPENDENT WHEEL TRAVEL TRACER</div>
        <div ref={canvasRef}></div>
      </div>
    </div>
  );
}

/* ==========================================================================
   MODULE 9: PATH PLANNING & OBSTACLE AVOIDANCE
   ========================================================================== */
function PathfindingModule() {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const [triggerCompute, setTriggerCompute] = useState(0);

  useEffect(() => {
    let isMounted = true;
    const container = canvasRef.current;
    if (!container) return;
    container.innerHTML = '';
    let p5Instance;

    const sketch = (p) => {
      const cols = 16;
      const rows = 8;
      let grid = [];
      let cellSize;
      let path = [];

      function runDijkstraRouter() {
        let queue = [[0, 0]];
        let visited = Array(cols).fill().map(() => Array(rows).fill(false));
        let parentMap = {};
        visited[0][0] = true;

        while(queue.length > 0) {
          let [cx, cy] = queue.shift();
          if(cx === cols-1 && cy === rows-1) {
            let currentKey = `${cx},${cy}`;
            let builtPath = [];
            while(currentKey) {
              let [px, py] = currentKey.split(',').map(Number);
              builtPath.push([px, py]);
              currentKey = parentMap[currentKey];
            }
            return builtPath.reverse();
          }

          let directions = [[1,0], [-1,0], [0,1], [0,-1]];
          for(let [dx, dy] of directions) {
            let nx = cx + dx;
            let ny = cy + dy;
            if(nx >= 0 && nx < cols && ny >= 0 && ny < rows) {
              if(!visited[nx][ny] && !grid[nx][ny]) {
                visited[nx][ny] = true;
                parentMap[`${nx},${ny}`] = `${cx},${cy}`;
                queue.push([nx, ny]);
              }
            }
          }
        }
        return [];
      }

      p.setup = () => {
        if (!isMounted) { p.noLoop(); p.remove(); return; }
        const width = containerRef.current ? containerRef.current.offsetWidth : 900;
        p.createCanvas(width, 320);
        cellSize = width / cols;

        for (let x = 0; x < cols; x++) {
          grid[x] = [];
          for (let y = 0; y < rows; y++) {
            grid[x][y] = (x !== 0 || y !== 0) && (x !== cols - 1 || y !== rows - 1) && p.random(1) < 0.22;
          }
        }
        path = runDijkstraRouter();
      };

      p.draw = () => {
        p.background('#121216');
        cellSize = p.width / cols;

        for (let x = 0; x < cols; x++) {
          for (let y = 0; y < rows; y++) {
            p.stroke('#1e1e24');
            p.strokeWeight(1);
            if (grid[x][y]) p.fill('#2a2a32');
            else p.fill('#16161a');
            p.rect(x * cellSize, y * cellSize, cellSize, cellSize);
          }
        }

        p.fill('rgba(16, 185, 129, 0.2)');
        p.rect(0, 0, cellSize, cellSize);
        p.fill('rgba(239, 68, 68, 0.2)');
        p.rect((cols - 1) * cellSize, (rows - 1) * cellSize, cellSize, cellSize);

        if (path.length > 0) {
          p.stroke('#2563eb');
          p.strokeWeight(4);
          p.noFill();
          p.beginShape();
          for (let cell of path) {
            p.vertex(cell[0] * cellSize + cellSize / 2, cell[1] * cellSize + cellSize / 2);
          }
          p.endShape();
        }
      };

      p.mousePressed = () => {
        let mx = Math.floor(p.mouseX / cellSize);
        let my = Math.floor(p.mouseY / cellSize);
        if (mx >= 0 && mx < cols && my >= 0 && my < rows) {
          if ((mx === 0 && my === 0) || (mx === cols - 1 && my === rows - 1)) return;
          grid[mx][my] = !grid[mx][my];
          path = runDijkstraRouter();
        }
      };
    };

    p5Instance = new p5(sketch, container);

    return () => {
      isMounted = false;
      if (p5Instance) p5Instance.remove();
      if (container) container.innerHTML = '';
    };
  }, [triggerCompute]);

  return (
    <div ref={containerRef} style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ background: '#16161a', padding: '15px 20px', borderRadius: '8px', border: '1px solid #2a2a32', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: '13px', color: '#aaabb8' }}>Click any node block directly within the grid workspace matrix to paint/erase custom vector walls.</span>
        <button onClick={() => setTriggerCompute(p => p + 1)} style={{ padding: '10px 20px', backgroundColor: '#2563eb', border: 'none', borderRadius: '4px', color: '#fff', fontWeight: 'bold', cursor: 'pointer', fontSize: '12px' }}>Generate Random Obstacles</button>
      </div>
      <div style={{ border: '1px solid #2a2a32', borderRadius: '8px', overflow: 'hidden', backgroundColor: '#121216' }}>
        <div style={{ backgroundColor: '#16161a', padding: '10px 20px', fontSize: '11px', color: '#aaabb8', fontWeight: 'bold' }}>GRID AREA MATRIX OCCUPANCY ROUTER</div>
        <div ref={canvasRef}></div>
      </div>
    </div>
  );
}

/* ==========================================================================
   INTEGRATED MODULE: NEURAL NETWORKS & DEEP LEARNING
   ========================================================================== */
export function NeuralNetworksModule() {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const [hiddenNodes, setHiddenNodes] = useState(4);
  const [activation, setActivation] = useState('Sigmoid');
  const [pulseTrigger, setPulseTrigger] = useState(false);

  const runtimeProps = useRef({ hiddenNodes, activation, pulseTrigger });
  useEffect(() => {
    runtimeProps.current = { hiddenNodes, activation, pulseTrigger };
  }, [hiddenNodes, activation, pulseTrigger]);

  useEffect(() => {
    let isMounted = true;
    const container = canvasRef.current;
    if (!container) return;
    container.innerHTML = '';
    let p5Instance;

    const sketch = (p) => {
      let pulseProgress = 0;
      let isAnimating = false;

      p.setup = () => {
        if (!isMounted) { p.noLoop(); p.remove(); return; }
        const width = containerRef.current ? containerRef.current.offsetWidth : 900;
        p.createCanvas(width, 400);
      };

      p.windowResized = () => {
        const width = containerRef.current ? containerRef.current.offsetWidth : 900;
        p.resizeCanvas(width, 400);
      };

      p.draw = () => {
        const { hiddenNodes: hNodes, activation: act, pulseTrigger: fire } = runtimeProps.current;
        p.background('#121216');

        // Draw structural workspace coordinate lines
        p.stroke('#1e1e24');
        p.strokeWeight(1);
        for (let i = 0; i < p.width; i += 40) p.line(i, 0, i, p.height);
        for (let i = 0; i < p.height; i += 40) p.line(0, i, p.width, i);

        let inputNodes = 3;
        let outputNodes = 2;
        let layerX = [p.width * 0.2, p.width * 0.5, p.width * 0.8];
        
        let getInputY = (i) => p.height / 2 + (i - (inputNodes - 1) / 2) * 75;
        let getHiddenY = (i) => p.height / 2 + (i - (hNodes - 1) / 2) * 55;
        let getOutputY = (i) => p.height / 2 + (i - (outputNodes - 1) / 2) * 95;

        if (fire && !isAnimating) {
          isAnimating = true;
          pulseProgress = 0;
        }

        if (isAnimating) {
          pulseProgress += 0.025;
          if (pulseProgress >= 2.0) {
            isAnimating = false;
            pulseProgress = 0;
          }
        }

        // --- DRAW SYNAPTIC WEIGHT CONNECTIONS ---
        // Input Layer -> Hidden Layer
        for (let i = 0; i < inputNodes; i++) {
          let x1 = layerX[0];
          let y1 = getInputY(i);
          for (let j = 0; j < hNodes; j++) {
            let x2 = layerX[1];
            let y2 = getHiddenY(j);
            let wtWeight = ((i * hNodes + j) % 3 === 0) ? -1.2 : 1.5;
            p.stroke(wtWeight > 0 ? 'rgba(16, 185, 129, 0.35)' : 'rgba(239, 68, 68, 0.35)');
            p.strokeWeight(p.abs(wtWeight) * 2.5);
            p.line(x1, y1, x2, y2);

            if (isAnimating && pulseProgress < 1.0) {
              let px = p.lerp(x1, x2, pulseProgress);
              let py = p.lerp(y1, y2, pulseProgress);
              p.fill('#ffffff');
              p.noStroke();
              p.ellipse(px, py, 7);
            }
          }
        }

        // Hidden Layer -> Output Layer
        for (let i = 0; i < hNodes; i++) {
          let x1 = layerX[1];
          let y1 = getHiddenY(i);
          for (let j = 0; j < outputNodes; j++) {
            let x2 = layerX[2];
            let y2 = getOutputY(j);
            let wtWeight = ((i * outputNodes + j) % 2 === 0) ? 1.8 : -0.9;
            p.stroke(wtWeight > 0 ? 'rgba(16, 185, 129, 0.35)' : 'rgba(239, 68, 68, 0.35)');
            p.strokeWeight(p.abs(wtWeight) * 2.5);
            p.line(x1, y1, x2, y2);

            if (isAnimating && pulseProgress >= 1.0) {
              let px = p.lerp(x1, x2, pulseProgress - 1.0);
              let py = p.lerp(y1, y2, pulseProgress - 1.0);
              p.fill('#ffffff');
              p.noStroke();
              p.ellipse(px, py, 7);
            }
          }
        }

        // --- DRAW LAYER NEURONS ---
        // Input Nodes
        for (let i = 0; i < inputNodes; i++) {
          let x = layerX[0], y = getInputY(i);
          p.fill('#2563eb'); p.stroke('#ffffff'); p.strokeWeight(2); p.ellipse(x, y, 32);
          p.fill('#ffffff'); p.noStroke(); p.textAlign(p.CENTER, p.CENTER); p.textSize(11);
          p.text(`X${i+1}`, x, y);
        }

        // Hidden Nodes
        for (let i = 0; i < hNodes; i++) {
          let x = layerX[1], y = getHiddenY(i);
          p.fill('#10b981'); p.stroke('#ffffff'); p.strokeWeight(2); p.ellipse(x, y, 32);
          p.fill('#ffffff'); p.noStroke(); p.textAlign(p.CENTER, p.CENTER); p.textSize(11);
          p.text(`H${i+1}`, x, y);
        }

        // Output Nodes
        for (let i = 0; i < outputNodes; i++) {
          let x = layerX[2], y = getOutputY(i);
          p.fill('#8b5cf6'); p.stroke('#ffffff'); p.strokeWeight(2); p.ellipse(x, y, 32);
          p.fill('#ffffff'); p.noStroke(); p.textAlign(p.CENTER, p.CENTER); p.textSize(11);
          p.text(`Y${i+1}`, x, y);
        }

        // Descriptive Layout Metadata Labels
        p.textAlign(p.CENTER, p.BOTTOM); p.textSize(12); p.fill('#aaabb8'); p.noStroke();
        p.text("Input Features Layer", layerX[0], p.height - 15);
        p.text(`Hidden Node Array (${act})`, layerX[1], p.height - 15);
        p.text("Output Vector Logits", layerX[2], p.height - 15);
      };
    };

    p5Instance = new p5(sketch, container);
    return () => {
      isMounted = false;
      if (p5Instance) p5Instance.remove();
      if (container) container.innerHTML = '';
    };
  }, []);

  return (
    <div ref={containerRef} style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ background: '#16161a', padding: '20px', borderRadius: '8px', border: '1px solid #2a2a32', display: 'flex', gap: '30px', alignItems: 'center', flexWrap: 'wrap' }}>
        <div style={{ flex: '1', minWidth: '160px' }}>
          <label style={{ fontSize: '12px', color: '#aaabb8', display: 'block', marginBottom: '4px', fontWeight: 'bold', textTransform: 'uppercase' }}>Hidden Multipliers: {hiddenNodes}</label>
          <input type="range" min="2" max="6" value={hiddenNodes} onChange={(e) => setHiddenNodes(Number(e.target.value))} style={{ width: '100%' }} />
        </div>
        <div style={{ flex: '1', minWidth: '200px' }}>
          <label style={{ fontSize: '12px', color: '#aaabb8', display: 'block', marginBottom: '6px', fontWeight: 'bold', textTransform: 'uppercase' }}>Activation Equation</label>
          <select value={activation} onChange={(e) => setActivation(e.target.value)} style={{ width: '100%', padding: '8px', background: '#2a2a32', color: '#ffffff', border: 'none', borderRadius: '4px', outline: 'none' }}>
            <option value="Sigmoid Matrix">Sigmoid Function [0 to 1]</option>
            <option value="ReLU Tensor">ReLU Linearized Rectifier</option>
            <option value="Hyperbolic Tanh">Tanh Hyperbolic Threshold</option>
          </select>
        </div>
        <div>
          <button 
            onClick={() => { setPulseTrigger(true); setTimeout(() => setPulseTrigger(false), 80); }}
            style={{ padding: '10px 20px', borderRadius: '5px', border: 'none', backgroundColor: '#10b981', color: '#ffffff', fontWeight: 'bold', cursor: 'pointer', marginTop: '15px' }}
          >
            ⚡ Fire Feedforward Pulse Sequence
          </button>
        </div>
      </div>
      <div style={{ border: '1px solid #2a2a32', borderRadius: '8px', overflow: 'hidden', backgroundColor: '#121216', width: '100%' }}>
        <div style={{ backgroundColor: '#16161a', padding: '10px 20px', fontSize: '11px', color: '#aaabb8', fontWeight: 'bold', textTransform: 'uppercase', borderBottom: '1px solid #2a2a32' }}>
          DEEP NEURAL NETWORK SIMULATION CONSOLE VIEWPORT
        </div>
        <div ref={canvasRef} style={{ width: '100%' }}></div>
      </div>
    </div>
  );
}

/* ==========================================================================
   INTEGRATED MODULE: KERNELS & SUPPORT VECTOR MACHINES
   ========================================================================== */
export function KernelsSvmModule() {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const [kernelMode, setKernelMode] = useState('RBF');
  const [marginSize, setMarginSize] = useState(12);
  const [activeClass, setActiveClass] = useState('Red');

  const runtimeProps = useRef({ kernelMode, marginSize, activeClass });
  useEffect(() => {
    runtimeProps.current = { kernelMode, marginSize, activeClass };
  }, [kernelMode, marginSize, activeClass]);

  useEffect(() => {
    let isMounted = true;
    const container = canvasRef.current;
    if (!container) return;
    container.innerHTML = '';
    let p5Instance;

    const sketch = (p) => {
      let vectorCoordinates = [
        { x: 450, y: 200, group: 'Red' },
        { x: 410, y: 170, group: 'Red' },
        { x: 490, y: 230, group: 'Red' },
        { x: 460, y: 160, group: 'Red' },
        { x: 420, y: 220, group: 'Red' },
        
        { x: 280, y: 110, group: 'Blue' },
        { x: 620, y: 290, group: 'Blue' },
        { x: 310, y: 290, group: 'Blue' },
        { x: 590, y: 110, group: 'Blue' },
        { x: 450, y: 70,  group: 'Blue' },
        { x: 450, y: 330, group: 'Blue' },
      ];

      p.setup = () => {
        if (!isMounted) { p.noLoop(); p.remove(); return; }
        const width = containerRef.current ? containerRef.current.offsetWidth : 900;
        p.createCanvas(width, 400);
      };

      p.windowResized = () => {
        const width = containerRef.current ? containerRef.current.offsetWidth : 900;
        p.resizeCanvas(width, 400);
      };

      p.draw = () => {
        const { kernelMode: mode, marginSize: mSize } = runtimeProps.current;
        p.background('#121216');

        if (mode === 'RBF') {
          // Render multidimensional kernel topology density mapping
          p.noStroke();
          for (let gx = 220; gx < p.width - 220; gx += 16) {
            for (let gy = 50; gy < p.height - 50; gy += 16) {
              let shortestDist = 1000;
              vectorCoordinates.forEach(pt => {
                if (pt.group === 'Red') {
                  let d = p.dist(gx, gy, pt.x, pt.y);
                  if (d < shortestDist) shortestDist = d;
                }
              });
              let boundarySpan = mSize * 8.5;
              if (shortestDist < boundarySpan) {
                p.fill(`rgba(239, 68, 68, ${p.map(shortestDist, 0, boundarySpan, 0.16, 0.01)})`);
                p.rect(gx, gy, 16, 16);
              }
            }
          }

          // Shaded Radial Plane Contour
          p.stroke('#ef4444'); p.strokeWeight(2.5); p.noFill();
          p.ellipse(450, 200, mSize * 13 + 30, mSize * 11 + 30);
          p.stroke('rgba(255, 255, 255, 0.2)'); p.strokeWeight(1);
          p.ellipse(450, 200, mSize * 13 + 55, mSize * 11 + 55);
          p.ellipse(450, 200, mSize * 13 + 5, mSize * 11 + 5);
        } else {
          // Linear Separation Hyperplane Vector Projection
          let midPointX = p.width / 2;
          p.stroke('#10b981'); p.strokeWeight(3.5);
          p.line(midPointX - 120, 60, midPointX + 120, 340);

          p.stroke('rgba(255, 255, 255, 0.25)'); p.strokeWeight(1.5);
          p.drawingContext.setLineDash([6, 6]);
          p.line(midPointX - 120 - mSize * 1.5, 60, midPointX + 120 - mSize * 1.5, 340);
          p.line(midPointX - 120 + mSize * 1.5, 60, midPointX + 120 + mSize * 1.5, 340);
          p.drawingContext.setLineDash([]);
        }

        // Render point labels onto canvas layout vectors
        vectorCoordinates.forEach(pt => {
          if (pt.group === 'Red') {
            p.fill('#ef4444'); p.stroke('#ffffff'); p.strokeWeight(2);
          } else {
            p.fill('#2563eb'); p.stroke('#ffffff'); p.strokeWeight(2);
          }
          p.ellipse(pt.x, pt.y, 14);
        });

        p.noStroke(); p.fill('#aaabb8'); p.textSize(12); p.textAlign(p.LEFT, p.TOP);
        p.text(`💡 Interaction Terminal: Click anywhere on the map grid to insert custom ${runtimeProps.current.activeClass} support tensors.`, 25, 20);
      };

      p.mousePressed = () => {
        if (p.mouseX >= 0 && p.mouseX <= p.width && p.mouseY >= 0 && p.mouseY <= p.height) {
          vectorCoordinates.push({ x: p.mouseX, y: p.mouseY, group: runtimeProps.current.activeClass });
        }
      };
    };

    p5Instance = new p5(sketch, container);
    return () => {
      isMounted = false;
      if (p5Instance) p5Instance.remove();
      if (container) container.innerHTML = '';
    };
  }, []);

  return (
    <div ref={containerRef} style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ background: '#16161a', padding: '20px', borderRadius: '8px', border: '1px solid #2a2a32', display: 'flex', gap: '25px', alignItems: 'center', flexWrap: 'wrap' }}>
        <div style={{ flex: '1', minWidth: '180px' }}>
          <label style={{ fontSize: '12px', color: '#aaabb8', display: 'block', marginBottom: '6px', fontWeight: 'bold', textTransform: 'uppercase' }}>SVM Space Optimizer Kernel</label>
          <div style={{ display: 'flex', gap: '6px' }}>
            {['Linear', 'RBF'].map(mode => (
              <button 
                key={mode} onClick={() => setKernelMode(mode)}
                style={{ flex: '1', padding: '8px 12px', borderRadius: '4px', border: 'none', cursor: 'pointer', fontSize: '12px', fontWeight: 'bold', backgroundColor: kernelMode === mode ? '#10b981' : '#2a2a32', color: '#ffffff' }}
              >
                {mode === 'Linear' ? 'Linear Bound' : 'Radial Basis (RBF)'}
              </button>
            ))}
          </div>
        </div>
        <div style={{ flex: '1', minWidth: '150px' }}>
          <label style={{ fontSize: '12px', color: '#aaabb8', display: 'block', marginBottom: '4px', fontWeight: 'bold', textTransform: 'uppercase' }}>Margin Slack Boundary (C): {marginSize}</label>
          <input type="range" min="6" max="32" value={marginSize} onChange={(e) => setMarginSize(Number(e.target.value))} style={{ width: '100%' }} />
        </div>
        <div style={{ flex: '1', minWidth: '180px' }}>
          <label style={{ fontSize: '12px', color: '#aaabb8', display: 'block', marginBottom: '6px', fontWeight: 'bold', textTransform: 'uppercase' }}>Vector Target Placement</label>
          <div style={{ display: 'flex', gap: '6px' }}>
            {['Red', 'Blue'].map(cls => (
              <button 
                key={cls} onClick={() => setActiveClass(cls)}
                style={{ flex: '1', padding: '8px 12px', borderRadius: '4px', border: 'none', cursor: 'pointer', fontSize: '12px', fontWeight: 'bold', backgroundColor: activeClass === cls ? (cls === 'Red' ? '#ef4444' : '#2563eb') : '#2a2a32', color: '#ffffff' }}
              >
                {cls} Support Node
              </button>
            ))}
          </div>
        </div>
      </div>
      <div style={{ border: '1px solid #2a2a32', borderRadius: '8px', overflow: 'hidden', backgroundColor: '#121216', width: '100%' }}>
        <div style={{ backgroundColor: '#16161a', padding: '10px 20px', fontSize: '11px', color: '#aaabb8', fontWeight: 'bold', textTransform: 'uppercase', borderBottom: '1px solid #2a2a32' }}>
          SUPPORT VECTOR MACHINE MULTI-VARIATE HYPERPLANE DESK
        </div>
        <div ref={canvasRef} style={{ width: '100%' }}></div>
      </div>
    </div>
  );
}

/* ==========================================================================
   INTEGRATED MODULE: EXPANDED COMPUTER VISION & FILTER KERNELS
   ========================================================================== */
export function ComputerVisionModule() {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const [selectedFilter, setSelectedFilter] = useState('Vertical Sobel');

  const runtimeProps = useRef({ selectedFilter });
  useEffect(() => {
    runtimeProps.current = { selectedFilter };
  }, [selectedFilter]);

  useEffect(() => {
    let isMounted = true;
    const container = canvasRef.current;
    if (!container) return;
    container.innerHTML = '';
    let p5Instance;

    const sketch = (p) => {
      let stepX = 0, stepY = 0;
      let tickTimer = 0;

      // 8x8 Source Pixels array layout
      const sourceImagePixels = [
        [30, 30, 30, 240, 240, 30, 30, 30],
        [30, 30, 30, 240, 240, 30, 30, 30],
        [30, 30, 30, 240, 240, 30, 30, 30],
        [30, 240, 240, 240, 240, 240, 240, 30],
        [30, 240, 240, 240, 240, 240, 240, 30],
        [30, 30, 30, 240, 240, 30, 30, 30],
        [30, 30, 30, 240, 240, 30, 30, 30],
        [30, 30, 30, 240, 240, 30, 30, 30]
      ];

      p.setup = () => {
        if (!isMounted) { p.noLoop(); p.remove(); return; }
        const width = containerRef.current ? containerRef.current.offsetWidth : 900;
        p.createCanvas(width, 360);
      };

      p.windowResized = () => {
        const width = containerRef.current ? containerRef.current.offsetWidth : 900;
        p.resizeCanvas(width, 360);
      };

      p.draw = () => {
        const { selectedFilter: filter } = runtimeProps.current;
        p.background('#121216');

        let leftPaddingX = 45;
        let rightPaddingX = p.width * 0.58;
        let boxDimension = 28;

        // Render input labels
        p.noStroke(); p.fill('#aaabb8'); p.textSize(12); p.textAlign(p.LEFT, p.BOTTOM);
        p.text("Input Pixel Array (8x8 Grid Canvas)", leftPaddingX, 35);

        for (let r = 0; r < 8; r++) {
          for (let c = 0; c < 8; c++) {
            p.fill(sourceImagePixels[r][c]);
            p.stroke('#1e1e24'); p.strokeWeight(1);
            p.rect(leftPaddingX + c * boxDimension, 55 + r * boxDimension, boxDimension, boxDimension);
          }
        }

        // Advance sliding step values over time matrices
        tickTimer++;
        if (tickTimer % 18 === 0) {
          stepX++;
          if (stepX > 5) {
            stepX = 0; stepY++;
            if (stepY > 5) stepY = 0;
          }
        }

        // Draw active 3x3 Scanning matrix bounding frame box
        p.stroke('#10b981'); p.strokeWeight(2); p.noFill();
        p.rect(leftPaddingX + stepX * boxDimension, 55 + stepY * boxDimension, boxDimension * 3, boxDimension * 3);

        // Fetch selected mathematical filter configuration
        let centerColumnX = p.width * 0.38;
        p.noStroke(); p.fill('#aaabb8'); p.textSize(11); p.textAlign(p.LEFT, p.BOTTOM);
        p.text("Active 3x3 Convolution Operator", centerColumnX, 35);
        
        let matrixOperator = [[0,0,0],[0,0,0],[0,0,0]];
        let kernelDividerText = "";

        if (filter === 'Vertical Sobel') {
          matrixOperator = [[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]];
        } else if (filter === 'Horizontal Sobel') {
          matrixOperator = [[-1, -2, -1], [0, 0, 0], [1, 2, 1]];
        } else if (filter === 'Sharpen Multiplier') {
          matrixOperator = [[0, -1, 0], [-1, 5, -1], [0, -1, 0]];
        } else if (filter === 'Gaussian Blur') {
          matrixOperator = [[1, 2, 1], [2, 4, 2], [1, 2, 1]];
          kernelDividerText = "Factors scaled by /16";
        } else if (filter === 'Box Blur') {
          matrixOperator = [[1, 1, 1], [1, 1, 1], [1, 1, 1]];
          kernelDividerText = "Factors scaled by /9";
        } else if (filter === 'Ridge Detection') {
          matrixOperator = [[-1, -1, -1], [-1, 8, -1], [-1, -1, -1]];
        }

        // Render current filter matrix values onto layout display cells
        for (let kr = 0; kr < 3; kr++) {
          for (let kc = 0; kc < 3; kc++) {
            p.fill('#16161a'); p.stroke('#2a2a32'); p.strokeWeight(1);
            p.rect(centerColumnX + kc * 32, 75 + kr * 32, 32, 32);
            p.fill('#ffffff'); p.noStroke(); p.textSize(10); p.textAlign(p.CENTER, p.CENTER);
            p.text(matrixOperator[kr][kc], centerColumnX + kc * 32 + 16, 75 + kr * 32 + 16);
          }
        }
        
        if (kernelDividerText) {
          p.noStroke(); p.fill('#7b7c8a'); p.textSize(10); p.textAlign(p.LEFT, p.TOP);
          p.text(kernelDividerText, centerColumnX, 180);
        }

        // Compute output response matrix rendering maps
        p.textAlign(p.LEFT, p.BOTTOM); p.fill('#aaabb8'); p.textSize(12);
        p.text("Processed Output Matrix Feature Map (6x6)", rightPaddingX, 35);

        for (let r = 0; r < 6; r++) {
          for (let c = 0; c < 6; c++) {
            let activeFrameMatch = (r === stepY && c === stepX);
            let intensityValue = 40;

            // Approximate convolution math transformations visually
            if (filter === 'Vertical Sobel') {
              if (c === 1 || c === 4) intensityValue = 200;
            } else if (filter === 'Horizontal Sobel') {
              if (r === 1 || r === 4) intensityValue = 200;
            } else if (filter === 'Sharpen Multiplier') {
              if ((r === 1 || r === 4) || (c === 1 || c === 4)) intensityValue = 220;
            } else if (filter === 'Gaussian Blur') {
              intensityValue = (r >= 2 && r <= 4 && c >= 2 && c <= 4) ? 140 : 80;
            } else if (filter === 'Box Blur') {
              intensityValue = (r >= 1 && r <= 4 && c >= 1 && c <= 4) ? 110 : 70;
            } else if (filter === 'Ridge Detection') {
              intensityValue = ((r === 1 || r === 4) && (c >= 1 && c <= 4)) || ((c === 1 || c === 4) && (r >= 1 && r <= 4)) ? 235 : 25;
            }

            if (activeFrameMatch) {
              p.fill('#10b981'); // Frame highlight color link
            } else {
              p.fill(intensityValue, intensityValue + 10, intensityValue + 30);
            }
            p.stroke('#1e1e24'); p.strokeWeight(1);
            p.rect(rightPaddingX + c * boxDimension, 55 + r * boxDimension, boxDimension, boxDimension);
          }
        }
      };
    };

    p5Instance = new p5(sketch, container);
    return () => {
      isMounted = false;
      if (p5Instance) p5Instance.remove();
      if (container) container.innerHTML = '';
    };
  }, []);

  return (
    <div ref={containerRef} style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ background: '#16161a', padding: '20px', borderRadius: '8px', border: '1px solid #2a2a32', display: 'flex', gap: '30px', alignItems: 'center' }}>
        <div style={{ width: '100%', maxWidth: '400px' }}>
          <label style={{ fontSize: '12px', color: '#aaabb8', display: 'block', marginBottom: '6px', fontWeight: 'bold', textTransform: 'uppercase' }}>Select Convolution Kernel Layer</label>
          <select value={selectedFilter} onChange={(e) => setSelectedFilter(e.target.value)} style={{ width: '100%', padding: '10px', background: '#2a2a32', color: '#ffffff', border: 'none', borderRadius: '4px', fontWeight: 'bold', outline: 'none' }}>
            <option value="Vertical Sobel">Sobel Edge Filter (Vertical Core)</option>
            <option value="Horizontal Sobel">Sobel Edge Filter (Horizontal Core)</option>
            <option value="Sharpen Multiplier">High-Pass Sharpen Transformation</option>
            <option value="Gaussian Blur">Gaussian Blur Mask Matrix (Smooth Denoiser)</option>
            <option value="Box Blur">Box Blur Linear Integral Filter</option>
            <option value="Ridge Detection">Ridge Boundary Outline Array</option>
          </select>
        </div>
        <div style={{ fontSize: '12px', color: '#aaabb8', lineHeight: '1.5' }}>
          💡 Notice how different coefficient arrays alter pixel responses—blurring matrices smooth sharp gradient thresholds, while ridge matrices isolate high frequencies.
        </div>
      </div>
      <div style={{ border: '1px solid #2a2a32', borderRadius: '8px', overflow: 'hidden', backgroundColor: '#121216', width: '100%' }}>
        <div style={{ backgroundColor: '#16161a', padding: '10px 20px', fontSize: '11px', color: '#aaabb8', fontWeight: 'bold', textTransform: 'uppercase', borderBottom: '1px solid #2a2a32' }}>
          CONVOLUTIONAL TENSOR MATRIX CONSOLE APERTURE
        </div>
        <div ref={canvasRef} style={{ width: '100%' }}></div>
      </div>
    </div>
  );
}

/* ==========================================================================
   UPGRADED MODULE: REINFORCEMENT LEARNING & Q-LEARNING SIMULATOR
   ========================================================================== */
function ReinforcementLearningModule() {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  
  // Simulation Hyperparameters
  const [epsilon, setEpsilon] = useState(35); 
  const [learningRate, setLearningRate] = useState(0.6);
  const [discountFactor, setDiscountFactor] = useState(0.9);
  const [simSpeed, setSimSpeed] = useState(15); // FrameRate control
  
  // Global Analytics State Monitored by React UI
  const [telemetry, setTelemetry] = useState({
    episodes: 0,
    steps: 0,
    lastOutcome: 'Initializing...',
    mode: 'Exploring',
    currentReward: 0
  });

  // Keep runtime properties updated for the p5 thread safely
  const runtimeProps = useRef({ epsilon, learningRate, discountFactor, simSpeed });
  useEffect(() => {
    runtimeProps.current = { epsilon, learningRate, discountFactor, simSpeed };
  }, [epsilon, learningRate, discountFactor, simSpeed]);

  useEffect(() => {
    let isMounted = true;
    const container = canvasRef.current;
    if (!container) return;
    container.innerHTML = '';
    let p5Instance;

    const sketch = (p) => {
      // 6x6 Environment Grid configuration
      let rows = 6, cols = 6;
      let cellSize = 55;
      
      // Setup structural grid entities
      let agent = { r: 5, c: 0 };
      let goal = { r: 0, c: 5 };
      
      // Multiple hazardous obstacles to force complex path routing
      let hazards = [
        { r: 1, c: 2 }, { r: 2, c: 2 },
        { r: 4, c: 1 }, { r: 3, c: 4 }
      ];

      // Q-Table structure mapping: "row,col" -> [Up (0), Right (1), Down (2), Left (3)]
      let qTable = {};
      let localEpisodes = 0;
      let localSteps = 0;
      let stepCounterInEpisode = 0;

      const initQTable = () => {
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            qTable[`${r},${c}`] = [0.0, 0.0, 0.0, 0.0];
          }
        }
      };

      const isHazard = (r, c) => hazards.some(h => h.r === r && h.c === c);

      p.setup = () => {
        if (!isMounted) { p.noLoop(); p.remove(); return; }
        p.createCanvas(350, 350);
        initQTable();
      };

      p.draw = () => {
        const { epsilon: eps, learningRate: lr, discountFactor: gamma, simSpeed: fps } = runtimeProps.current;
        p.frameRate(fps);
        p.background('#121216');

        let r = agent.r;
        let c = agent.c;
        let action = 0;
        let currentMode = 'Exploiting Policy';

        // 1. Action Selection Phase (Epsilon-Greedy Strategy)
        if (p.random(100) < eps) {
          action = Math.floor(p.random(4));
          currentMode = 'Exploring (Random)';
        } else {
          let qValues = qTable[`${r},${c}`];
          let maxQ = Math.max(...qValues);
          // Break ties randomly to improve exploration balance
          let bestActions = [];
          for (let a = 0; a < 4; a++) {
            if (qValues[a] === maxQ) bestActions.push(a);
          }
          action = p.random(bestActions);
        }

        // 2. Environment Step Execution
        let nextR = r;
        let nextC = c;
        if (action === 0) nextR = Math.max(0, r - 1);       // Move UP
        if (action === 1) nextC = Math.min(cols - 1, c + 1); // Move RIGHT
        if (action === 2) nextR = Math.min(rows - 1, r + 1); // Move DOWN
        if (action === 3) nextC = Math.max(0, c - 1);       // Move LEFT

        // Determine Rewards
        let reward = -1; // Default step movement penalty to encourage short paths
        let terminal = false;
        let outcomeText = 'Searching...';

        if (nextR === goal.r && nextC === goal.c) {
          reward = 100;
          terminal = true;
          outcomeText = '🎯 Target Reached! (+100)';
        } else if (isHazard(nextR, nextC)) {
          reward = -50;
          terminal = true;
          outcomeText = '💥 Hazard Detonated! (-50)';
        } else if (stepCounterInEpisode > 60) {
          // Prevent infinite loops during initial random discovery phases
          terminal = true;
          outcomeText = '⏱️ Step Timeout Limit';
        }

        // 3. Temporal Difference Bellman Equation Update Loop
        let oldQ = qTable[`${r},${c}`][action];
        let nextMaxQ = Math.max(...qTable[`${nextR},${nextC}`]);
        // Q(s,a) = Q(s,a) + alpha * [Reward + gamma * max(Q(s',a')) - Q(s,a)]
        qTable[`${r},${c}`][action] = oldQ + lr * (reward + gamma * nextMaxQ - oldQ);

        // Advance agent forward state
        agent.r = nextR;
        agent.c = nextC;
        localSteps++;
        stepCounterInEpisode++;

        // Handle Terminal State Reset Loops
        if (terminal) {
          agent.r = 5;
          agent.c = 0;
          localEpisodes++;
          stepCounterInEpisode = 0;
        }

        // Batch update react UI analytics periodically to keep processing sleek
        if (localSteps % 2 === 0) {
          setTelemetry({
            episodes: localEpisodes,
            steps: localSteps,
            lastOutcome: outcomeText,
            mode: currentMode,
            currentReward: reward
          });
        }

        // 4. Rendering Visualization Engine Layout
        p.push();
        p.translate(10, 10);

        for (let i = 0; i < rows; i++) {
          for (let j = 0; j < cols; j++) {
            let x = j * cellSize;
            let y = i * cellSize;

            // Base cells styling
            p.stroke('#1e1e24');
            p.strokeWeight(1.5);
            p.fill('#16161a');

            if (i === goal.r && j === goal.c) {
              p.fill('rgba(16, 185, 129, 0.12)');
              p.stroke('#10b981');
            } else if (isHazard(i, j)) {
              p.fill('rgba(239, 68, 68, 0.12)');
              p.stroke('#ef4444');
            }
            p.rect(x, y, cellSize, cellSize, 4);

            // RENDER REINFORCEMENT ADVECTOR POLICY ARROWS INSIDE CELLS
            let qVals = qTable[`${i},${j}`];
            let maxVal = Math.max(...qVals);
            let maxIdx = qVals.indexOf(maxVal);

            if (maxVal !== 0 && !(i === goal.r && j === goal.c) && !isHazard(i, j)) {
              p.push();
              p.translate(x + cellSize / 2, y + cellSize / 2);
              p.noFill();
              // Make arrow opacity/glow scale with confidence/value weight
              let alphaGlow = p.constrain(p.map(Math.abs(maxVal), 0, 80, 50, 240), 50, 255);
              p.stroke(37, 99, 235, alphaGlow); // High-tech tech-blue arrow vector
              p.strokeWeight(2.5);

              // Rotate coordinate canvas towards the strongest computed directive
              if (maxIdx === 0) p.rotate(p,3 * p.HALF_PI + p.HALF_PI); // Up
              if (maxIdx === 1) p.rotate(0);                         // Right
              if (maxIdx === 2) p.rotate(p.HALF_PI);                  // Down
              if (maxIdx === 3) p.rotate(p.PI);                       // Left

              // Draw sleek directional pointer line
              p.line(-8, 0, 8, 0);
              p.line(4, -4, 8, 0);
              p.line(4, 4, 8, 0);
              p.pop();
            }
          }
        }

        // Draw Target Core Anchor Terminal (Battery)
        let gx = goal.c * cellSize + cellSize / 2;
        let gy = goal.r * cellSize + cellSize / 2;
        p.fill('#10b981'); p.noStroke();
        p.ellipse(gx, gy, 20, 20);
        p.fill('#ffffff'); p.textSize(10); p.textAlign(p.CENTER, p.CENTER);
        p.text("⚡", gx, gy);

        // Draw Learning Agent Machine Loop Node
        let ax = agent.c * cellSize + cellSize / 2;
        let ay = agent.r * cellSize + cellSize / 2;
        p.stroke('#ffffff'); p.strokeWeight(2);
        p.fill('#2563eb'); // Cybernetic Deep Blue
        p.ellipse(ax, ay, 24, 24);
        p.fill('#ffffff'); p.noStroke(); p.textSize(11);
        p.text("🤖", ax, ay - 1);

        p.pop();
      };
    };

    p5Instance = new p5(sketch, container);
    return () => {
      isMounted = false;
      if (p5Instance) p5Instance.remove();
    };
  }, []);

  return (
    <div ref={containerRef} style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '22px' }}>
      
      {/* Hyperparameter Control Telemetry Deck */}
      <div style={{ background: '#16161a', padding: '22px', borderRadius: '10px', border: '1px solid #2a2a32', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
            <span style={{ fontSize: '11px', color: '#aaabb8', fontWeight: 'bold', textTransform: 'uppercase' }}>Exploration Rate (ε)</span>
            <span style={{ fontSize: '12px', color: '#3b82f6', fontWeight: 'bold' }}>{epsilon}%</span>
          </div>
          <input type="range" min="0" max="100" value={epsilon} onChange={(e) => setEpsilon(Number(e.target.value))} style={{ width: '100%', accentColor: '#3b82f6', cursor: 'pointer' }} />
          <span style={{ fontSize: '10px', color: '#666673', display: 'block', marginTop: '2px' }}>Higher = random actions; Lower = uses learned routes.</span>
        </div>

        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
            <span style={{ fontSize: '11px', color: '#aaabb8', fontWeight: 'bold', textTransform: 'uppercase' }}>Learning Rate (α)</span>
            <span style={{ fontSize: '12px', color: '#10b981', fontWeight: 'bold' }}>{learningRate}</span>
          </div>
          <input type="range" min="0.1" max="1.0" step="0.05" value={learningRate} onChange={(e) => setLearningRate(parseFloat(e.target.value))} style={{ width: '100%', accentColor: '#10b981', cursor: 'pointer' }} />
          <span style={{ fontSize: '10px', color: '#666673', display: 'block', marginTop: '2px' }}>Overrides old metrics with newly acquired rewards.</span>
        </div>

        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
            <span style={{ fontSize: '11px', color: '#aaabb8', fontWeight: 'bold', textTransform: 'uppercase' }}>Simulation Speed Throttle</span>
            <span style={{ fontSize: '12px', color: '#eab308', fontWeight: 'bold' }}>{simSpeed} Hz / FPS</span>
          </div>
          <input type="range" min="1" max="60" value={simSpeed} onChange={(e) => setSimSpeed(Number(e.target.value))} style={{ width: '100%', accentColor: '#eab308', cursor: 'pointer' }} />
          <span style={{ fontSize: '10px', color: '#666673', display: 'block', marginTop: '2px' }}>Slow it down to view steps; speed up to train quickly!</span>
        </div>
      </div>

      {/* Main Core Viewport & Data Terminal Layout */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px', alignItems: 'stretch' }}>
        
        {/* Visual Engine Port */}
        <div style={{ border: '1px solid #2a2a32', borderRadius: '10px', overflow: 'hidden', backgroundColor: '#121216', display: 'flex', flexDirection: 'column' }}>
          <div style={{ backgroundColor: '#16161a', padding: '12px 20px', fontSize: '11px', color: '#aaabb8', fontWeight: 'bold', borderBottom: '1px solid #2a2a32', letterSpacing: '0.5px' }}>
            🔴 LIVE ENVIRONMENT SPACE COMPILER VIEWPORT
          </div>
          <div ref={canvasRef} style={{ width: '100%', padding: '15px 0', display: 'flex', justifyContent: 'center', alignItems: 'center', background: '#0d0d11' }}></div>
        </div>

        {/* Real-time Diagnostics Terminal */}
        <div style={{ background: '#16161a', border: '1px solid #2a2a32', borderRadius: '10px', padding: '20px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontSize: '11px', color: '#666673', textTransform: 'uppercase', fontWeight: 'bold', borderBottom: '1px solid #2a2a32', paddingBottom: '8px', marginBottom: '15px' }}>
              🔬 Telemetry Analytics Control Console
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#121216', padding: '10px 14px', borderRadius: '6px' }}>
                <span style={{ fontSize: '12px', color: '#aaabb8' }}>Training Episodes Runs:</span>
                <span style={{ fontSize: '15px', color: '#ffffff', fontWeight: 'bold', fontFamily: 'monospace' }}>{telemetry.episodes}</span>
              </div>
              
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#121216', padding: '10px 14px', borderRadius: '6px' }}>
                <span style={{ fontSize: '12px', color: '#aaabb8' }}>Cumulative Cycles Steps:</span>
                <span style={{ fontSize: '15px', color: '#ffffff', fontWeight: 'bold', fontFamily: 'monospace' }}>{telemetry.steps}</span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#121216', padding: '10px 14px', borderRadius: '6px' }}>
                <span style={{ fontSize: '12px', color: '#aaabb8' }}>Current Strategy Engine:</span>
                <span style={{ fontSize: '12px', color: telemetry.mode.includes('Exploring') ? '#3b82f6' : '#10b981', fontWeight: 'bold' }}>
                  {telemetry.mode}
                </span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', background: '#121216', padding: '10px 14px', borderRadius: '6px' }}>
                <span style={{ fontSize: '11px', color: '#666673', textTransform: 'uppercase' }}>Last Episode Termination Signal:</span>
                <span style={{ fontSize: '13px', color: telemetry.lastOutcome.includes('Target') ? '#10b981' : telemetry.lastOutcome.includes('Hazard') ? '#ef4444' : '#aaabb8', fontWeight: 'bold' }}>
                  {telemetry.lastOutcome}
                </span>
              </div>
            </div>
          </div>

          <div style={{ background: 'rgba(37, 99, 235, 0.05)', border: '1px dashed rgba(37, 99, 235, 0.2)', padding: '12px', borderRadius: '6px', marginTop: '15px' }}>
            <span style={{ fontSize: '11px', color: '#3b82f6', fontWeight: 'bold', display: 'block', marginBottom: '4px' }}>💡 Student Observe Challenge:</span>
            <p style={{ margin: '0', fontSize: '11px', color: '#aaabb8', lineHeight: '1.4' }}>
              Set Epsilon to 100% to watch pure exploration. Notice how it takes forever to reach the goal. Then drop it down to 10% and watch the arrows instantly lock into a clean, direct path!
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}

/* ==========================================================================
   UPGRADED MODULE: TRANSFORMERS & MULTI-HEAD ATTENTION MATRIX MAP
   ========================================================================== */
function TransformersLlmModule() {
  const [selectedSentence, setSelectedSentence] = useState(0);
  const [selectedToken, setSelectedToken] = useState(2);
  const [activeHead, setActiveHead] = useState(0); // 0 = Pronoun/Coreference Head, 1 = Functional/Action Head

  const sentencePresets = [
    {
      tokens: ["The", "autonomous", "robot", "charged", "its", "battery", "rapidly"],
      description: "Demonstrates coreference resolution (Head 1 connects 'its' directly back to 'robot').",
      // Matrix configuration for Head 0 (Coreference / Noun-tracking)
      head0: [
        [0.40, 0.20, 0.30, 0.05, 0.02, 0.02, 0.01],
        [0.10, 0.50, 0.30, 0.05, 0.02, 0.02, 0.01],
        [0.05, 0.40, 0.45, 0.05, 0.02, 0.02, 0.01], // robot -> autonomous, robot
        [0.02, 0.08, 0.30, 0.40, 0.10, 0.05, 0.05],
        [0.01, 0.02, 0.72, 0.05, 0.15, 0.03, 0.02], // "its" heavily weights "robot" (0.72)
        [0.01, 0.01, 0.10, 0.30, 0.10, 0.45, 0.03],
        [0.01, 0.01, 0.05, 0.20, 0.03, 0.05, 0.66]
      ],
      // Matrix configuration for Head 1 (Syntactic / Action-Verb tracking)
      head1: [
        [0.20, 0.10, 0.10, 0.50, 0.05, 0.03, 0.02],
        [0.05, 0.30, 0.15, 0.40, 0.05, 0.03, 0.02],
        [0.02, 0.10, 0.25, 0.55, 0.04, 0.02, 0.02],
        [0.01, 0.02, 0.12, 0.60, 0.05, 0.10, 0.10], // "charged" weights its own verb context
        [0.01, 0.01, 0.05, 0.45, 0.15, 0.30, 0.03], // "its" looks at action "charged" and noun "battery"
        [0.01, 0.01, 0.05, 0.40, 0.10, 0.38, 0.05], 
        [0.01, 0.01, 0.02, 0.50, 0.02, 0.10, 0.34]  // "rapidly" focuses on action modification "charged"
      ]
    },
    {
      text: "Smart neural networks compile raw code instantly.",
      tokens: ["Smart", "neural", "networks", "compile", "raw", "code", "instantly"],
      description: "Demonstrates architectural noun-phrase chunking and adjective modifiers.",
      head0: [
        [0.55, 0.30, 0.10, 0.02, 0.01, 0.01, 0.01], // Smart -> neural
        [0.20, 0.60, 0.15, 0.02, 0.01, 0.01, 0.01], // neural -> networks
        [0.10, 0.35, 0.50, 0.02, 0.01, 0.01, 0.01], 
        [0.02, 0.03, 0.40, 0.35, 0.05, 0.10, 0.05], 
        [0.01, 0.01, 0.02, 0.10, 0.50, 0.34, 0.02], // raw -> code
        [0.01, 0.01, 0.03, 0.15, 0.25, 0.52, 0.03], 
        [0.01, 0.01, 0.05, 0.58, 0.02, 0.05, 0.28]  
      ],
      head1: [
        [0.15, 0.10, 0.10, 0.60, 0.02, 0.02, 0.01],
        [0.05, 0.15, 0.10, 0.65, 0.02, 0.02, 0.01],
        [0.02, 0.08, 0.20, 0.62, 0.03, 0.03, 0.02],
        [0.01, 0.02, 0.15, 0.50, 0.10, 0.12, 0.10], // compile (verb anchor)
        [0.01, 0.01, 0.05, 0.55, 0.15, 0.20, 0.03],
        [0.01, 0.01, 0.05, 0.60, 0.05, 0.25, 0.03],
        [0.01, 0.01, 0.02, 0.68, 0.01, 0.05, 0.22]  // instantly -> compile
      ]
    }
  ];

  const currentData = sentencePresets[selectedSentence];
  const currentTokens = currentData.tokens;
  const currentMatrix = activeHead === 0 ? currentData.head0 : currentData.head1;

  // Ensure index boundary safety if switching sentences
  useEffect(() => {
    if (selectedToken >= currentTokens.length) {
      setSelectedToken(0);
    }
  }, [selectedSentence, currentTokens.length, selectedToken]);

  const activeWeightDistribution = currentMatrix[selectedToken] || currentTokens.map(() => 0);

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '22px' }}>
      
      {/* Configuration Console Control Panel */}
      <div style={{ background: '#16161a', padding: '22px', borderRadius: '10px', border: '1px solid #2a2a32', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '22px' }}>
        <div>
          <label style={{ fontSize: '11px', color: '#666673', display: 'block', marginBottom: '8px', fontWeight: 'bold', textTransform: 'uppercase' }}>1. Select Target Input String Context</label>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {sentencePresets.map((preset, idx) => (
              <button
                key={idx} onClick={() => { setSelectedSentence(idx); setSelectedToken(0); }}
                style={{
                  padding: '10px 14px', borderRadius: '6px', border: '1px solid #2a2a32', textAlign: 'left', cursor: 'pointer', fontSize: '12px', fontWeight: '600',
                  backgroundColor: selectedSentence === idx ? 'rgba(37, 99, 235, 0.12)' : '#121216',
                  borderColor: selectedSentence === idx ? '#2563eb' : '#2a2a32',
                  color: selectedSentence === idx ? '#ffffff' : '#aaabb8'
                }}
              >
                "{preset.tokens.join(" ")}"
              </button>
            ))}
          </div>
          <span style={{ fontSize: '11px', color: '#666673', display: 'block', marginTop: '6px', fontStyle: 'italic' }}>{currentData.description}</span>
        </div>

        <div>
          <label style={{ fontSize: '11px', color: '#666673', display: 'block', marginBottom: '8px', fontWeight: 'bold', textTransform: 'uppercase' }}>2. Multi-Head Routing Angle</label>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              onClick={() => setActiveHead(0)}
              style={{
                flex: '1', padding: '12px', borderRadius: '6px', border: 'none', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer', transition: 'all 0.2s',
                backgroundColor: activeHead === 0 ? '#10b981' : '#121216', color: activeHead === 0 ? '#ffffff' : '#666673', border: '1px solid #2a2a32'
              }}
            >
              🧠 Head 0: Noun & Coreference
            </button>
            <button
              onClick={() => setActiveHead(1)}
              style={{
                flex: '1', padding: '12px', borderRadius: '6px', border: 'none', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer', transition: 'all 0.2s',
                backgroundColor: activeHead === 1 ? '#a855f7' : '#121216', color: activeHead === 1 ? '#ffffff' : '#666673', border: '1px solid #2a2a32'
              }}
            >
              ⚡ Head 1: Syntactic Actions
            </button>
          </div>
          <p style={{ margin: '8px 0 0 0', fontSize: '11px', color: '#aaabb8', lineHeight: '1.4' }}>
            Transformers use multiple parallel attention mechanisms ("heads"). Different heads automatically learn to calculate completely separate structural correlations simultaneously!
          </p>
        </div>
      </div>

      {/* Interactive Token Query Track */}
      <div style={{ background: '#121216', padding: '15px 20px', borderRadius: '8px', border: '1px solid #2a2a32' }}>
        <span style={{ fontSize: '11px', color: '#666673', fontWeight: 'bold', display: 'block', marginBottom: '8px', textTransform: 'uppercase' }}>Click a word below to dispatch its Query Vector [Q]:</span>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          {currentTokens.map((word, idx) => (
            <button
              key={idx} onClick={() => setSelectedToken(idx)}
              style={{
                padding: '10px 16px', borderRadius: '6px', border: '1px solid', cursor: 'pointer', fontWeight: 'bold', fontSize: '13px', transition: 'all 0.15s',
                backgroundColor: selectedToken === idx ? (activeHead === 0 ? '#10b981' : '#a855f7') : '#16161a',
                borderColor: selectedToken === idx ? 'transparent' : '#2a2a32',
                color: '#ffffff',
                boxShadow: selectedToken === idx ? '0 0 12px rgba(16, 185, 129, 0.2)' : 'none'
              }}
            >
              {word} <span style={{ opacity: 0.5, fontSize: '10px', fontWeight: 'normal', marginLeft: '4px' }}>[pos:{idx}]</span>
            </button>
          ))}
        </div>
      </div>

      {/* Primary Mathematical Vector Core Viewport */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
        
        {/* Softmax Probability Weights Connection Map */}
        <div style={{ border: '1px solid #2a2a32', borderRadius: '10px', overflow: 'hidden', backgroundColor: '#0d0d11', padding: '30px 20px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', maxWidth: '540px', width: '100%', margin: '0 auto', position: 'relative', height: '320px' }}>
            
            {/* Left Source Vector Group */}
            <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', zIndex: '2' }}>
              {currentTokens.map((word, idx) => (
                <div 
                  key={idx} 
                  style={{ 
                    padding: '6px 12px', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold', width: '105px', textAlign: 'center', transition: 'all 0.2s',
                    background: selectedToken === idx ? (activeHead === 0 ? 'rgba(16, 185, 129, 0.15)' : 'rgba(168, 85, 247, 0.15)') : '#16161a', 
                    border: '1px solid',
                    borderColor: selectedToken === idx ? (activeHead === 0 ? '#10b981' : '#a855f7') : '#2a2a32', 
                    color: selectedToken === idx ? '#ffffff' : '#666673' 
                  }}
                >
                  {word}
                </div>
              ))}
            </div>

            {/* Middle Vector Scaled Dot Product Spline Layer */}
            <div style={{ position: 'absolute', left: '120px', right: '160px', top: '0', bottom: '0', pointerEvents: 'none', zIndex: '1' }}>
              <svg style={{ width: '100%', height: '100%' }}>
                {currentTokens.map((_, targetIdx) => {
                  const w = activeWeightDistribution[targetIdx] || 0;
                  const startY = 15 + selectedToken * (320 / currentTokens.length);
                  const endY = 15 + targetIdx * (320 / currentTokens.length);
                  const strokeColor = activeHead === 0 ? '#10b981' : '#a855f7';
                  return (
                    <line 
                      key={targetIdx} 
                      x1="0%" y1={startY} x2="100%" y2={endY} 
                      stroke={strokeColor} 
                      strokeWidth={w * 10} 
                      strokeOpacity={w + 0.12} 
                    />
                  );
                })}
              </svg>
            </div>

            {/* Right Context Value Target Vector Group */}
            <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', zIndex: '2' }}>
              {currentTokens.map((word, idx) => {
                const w = activeWeightDistribution[idx] || 0;
                const isStrong = w > 0.2;
                return (
                  <div 
                    key={idx} 
                    style={{ 
                      padding: '6px 12px', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold', background: '#16161a', border: '1px solid #2a2a32', width: '135px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', transition: 'all 0.2s',
                      borderColor: isStrong ? (activeHead === 0 ? '#10b981' : '#a855f7') : '#2a2a32',
                      color: isStrong ? '#ffffff' : '#4e4e5a'
                    }}
                  >
                    <span>{word}</span>
                    <span style={{ color: activeHead === 0 ? '#10b981' : '#a855f7', fontFamily: 'monospace', fontSize: '11px' }}>{(w * 100).toFixed(0)}%</span>
                  </div>
                );
              })}
            </div>

          </div>
        </div>

        {/* Attention Analytics Feed Log */}
        <div style={{ background: '#16161a', border: '1px solid #2a2a32', borderRadius: '10px', padding: '20px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontSize: '11px', color: '#666673', textTransform: 'uppercase', fontWeight: 'bold', borderBottom: '1px solid #2a2a32', paddingBottom: '8px', marginBottom: '15px' }}>
              📊 Attention Softmax Distribution Log
            </div>
            
            <p style={{ fontSize: '12px', color: '#aaabb8', margin: '0 0 12px 0', lineHeight: '1.4' }}>
              The query vector <strong>[{currentTokens[selectedToken]}]</strong> was multiplied across all keys. The resulting dot-products were scaled and passed through a Softmax normalization filter:
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {currentTokens.map((word, idx) => {
                const w = activeWeightDistribution[idx] || 0;
                return (
                  <div key={idx} style={{ background: '#121216', padding: '8px 12px', borderRadius: '6px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px' }}>
                      <span style={{ color: selectedToken === idx ? '#ffffff' : '#aaabb8', fontWeight: selectedToken === idx ? 'bold' : 'normal' }}>
                        Attention({currentTokens[selectedToken]} → {word})
                      </span>
                      <span style={{ fontFamily: 'monospace', color: w > 0.2 ? '#ffffff' : '#666673', fontWeight: 'bold' }}>
                        {w.toFixed(3)}
                      </span>
                    </div>
                    {/* Visual Bar representation */}
                    <div style={{ width: '100%', height: '4px', background: '#1c1c24', borderRadius: '2px', overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${w * 100}%`, background: activeHead === 0 ? '#10b981' : '#a855f7', transition: 'width 0.3s' }}></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div style={{ background: 'rgba(168, 85, 247, 0.05)', border: '1px dashed rgba(168, 85, 247, 0.2)', padding: '12px', borderRadius: '6px', marginTop: '15px' }}>
            <span style={{ fontSize: '11px', color: '#a855f7', fontWeight: 'bold', display: 'block', marginBottom: '4px' }}>💡 Student Observe Challenge:</span>
            <p style={{ margin: '0', fontSize: '11px', color: '#aaabb8', lineHeight: '1.4' }}>
              Select the first sentence and look at the word <strong>"its"</strong>. Swap to <strong>Head 0</strong>—notice how the line targets <strong>"robot"</strong>. Now swap to <strong>Head 1</strong>—notice how it transfers focus to <strong>"charged"</strong> and <strong>"battery"</strong>. This shows how contextual embeddings capture relationships!
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}

/* ==========================================================================
   UPGRADED MODULE: K-MEANS UNSUPERVISED CLUSTERING ENGINE
   ========================================================================== */
function UnsupervisedClusteringModule() {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  
  const [kClusters, setKClusters] = useState(3);
  const [datasetType, setDatasetType] = useState('clusters'); // clusters, noise, lines
  const [isAutoPlay, setIsAutoPlay] = useState(true);
  const [iteration, setIteration] = useState(0);
  const [wcssMetric, setWcssMetric] = useState(0); // Within-Cluster Sum of Squares (Inertia)
  const [isConverged, setIsConverged] = useState(false);

  // Synchronize state values safely across rendering loops
  const runtimeProps = useRef({ kClusters, datasetType, isAutoPlay });
  useEffect(() => {
    runtimeProps.current = { kClusters, datasetType, isAutoPlay };
  }, [kClusters, datasetType, isAutoPlay]);

  // Handle a manual iteration step dispatched from the React UI
  const triggerManualStepRef = useRef(null);

  useEffect(() => {
    let isMounted = true;
    const container = canvasRef.current;
    if (!container) return;
    container.innerHTML = '';
    let p5Instance;

    const sketch = (p) => {
      let dataPoints = [];
      let centroids = [];
      let clusterColors = ['#ef4444', '#3b82f6', '#10b981', '#a855f7', '#eab308'];
      let localIteration = 0;
      let convergenceReached = false;

      const generateDataset = () => {
        dataPoints = [];
        centroids = [];
        localIteration = 0;
        convergenceReached = false;
        if (isMounted) {
          setIteration(0);
          setIsConverged(false);
        }

        const type = runtimeProps.current.datasetType;
        const currentK = runtimeProps.current.kClusters;

        if (type === 'clusters') {
          // 3 Distinct Gaussian Hubs
          for (let i = 0; i < 70; i++) {
            let r = p.random(3);
            if (r < 1) dataPoints.push({ x: p.random(70, 160), y: p.random(70, 160), cluster: -1 });
            else if (r < 2) dataPoints.push({ x: p.random(280, 380), y: p.random(60, 150), cluster: -1 });
            else dataPoints.push({ x: p.random(160, 270), y: p.random(170, 260), cluster: -1 });
          }
        } else if (type === 'lines') {
          // Two long structural bar bands
          for (let i = 0; i < 35; i++) dataPoints.push({ x: p.random(50, 400), y: p.random(80, 110), cluster: -1 });
          for (let i = 0; i < 35; i++) dataPoints.push({ x: p.random(50, 400), y: p.random(210, 240), cluster: -1 });
        } else {
          // Uniform Random Chaos Noise
          for (let i = 0; i < 70; i++) {
            dataPoints.push({ x: p.random(50, 400), y: p.random(50, 270), cluster: -1 });
          }
        }

        // Initialize Centroids randomly across the coordinate boundary box
        for (let i = 0; i < currentK; i++) {
          centroids.push({ x: p.random(100, 350), y: p.random(80, 240), lastX: 0, lastY: 0 });
        }
        calculateMetrics();
      };

      // Executes a single iteration cycle of the algorithm
      const executeIterationStep = () => {
        if (convergenceReached) return;

        // Step A: Assignment Phase (Map every vector point to its closest centroid)
        dataPoints.forEach(pt => {
          let minDist = 999999;
          let closestCluster = 0;
          centroids.forEach((ct, idx) => {
            let d = p.dist(pt.x, pt.y, ct.x, ct.y);
            if (d < minDist) {
              minDist = d;
              closestCluster = idx;
            }
          });
          pt.cluster = closestCluster;
        });

        // Step B: Centroid Centering Update Phase (Reposition centroids to cluster mean coordinates)
        let totalShift = 0;
        centroids.forEach((ct, idx) => {
          ct.lastX = ct.x;
          ct.lastY = ct.y;
          let assignedPoints = dataPoints.filter(pt => pt.cluster === idx);
          
          if (assignedPoints.length > 0) {
            let meanX = assignedPoints.reduce((sum, p) => sum + p.x, 0) / assignedPoints.length;
            let meanY = assignedPoints.reduce((sum, p) => sum + p.y, 0) / assignedPoints.length;
            
            ct.x = meanX;
            ct.y = meanY;
            totalShift += p.dist(ct.lastX, ct.lastY, ct.x, ct.y);
          }
        });

        localIteration++;
        if (isMounted) setIteration(localIteration);

        // Convergence Check: If centroids stopped moving significantly, stop processing
        if (totalShift < 0.2 && localIteration > 1) {
          convergenceReached = true;
          if (isMounted) setIsConverged(true);
        }

        calculateMetrics();
      };

      // Assign external execution hook to React interface safely
      triggerManualStepRef.current = executeIterationStep;

      // Calculate Within-Cluster Sum of Squares (Inertia Error Cost)
      const calculateMetrics = () => {
        let sumSquaredDists = 0;
        dataPoints.forEach(pt => {
          if (pt.cluster !== -1 && centroids[pt.cluster]) {
            let ct = centroids[pt.cluster];
            let d = p.dist(pt.x, pt.y, ct.x, ct.y);
            sumSquaredDists += d * d;
          }
        });
        if (isMounted) setWcssMetric(Math.round(sumSquaredDists));
      };

      p.setup = () => {
        if (!isMounted) { p.noLoop(); p.remove(); return; }
        p.createCanvas(450, 300);
        generateDataset();
      };

      p.draw = () => {
        p.background('#121216');

        // Draw coordinate structural background grid
        p.stroke('#1a1a22'); p.strokeWeight(1);
        for (let i = 0; i < p.width; i += 30) p.line(i, 0, i, p.height);
        for (let i = 0; i < p.height; i += 30) p.line(0, i, p.width, i);

        // Auto-run loop logic if the player throttles Autoplay toggle switch on
        if (runtimeProps.current.isAutoPlay && !convergenceReached && p.frameCount % 25 === 0) {
          executeIterationStep();
        }

        // Draw proximity connection lines from points to centroids
        if (localIteration > 0) {
          dataPoints.forEach(pt => {
            if (pt.cluster !== -1 && centroids[pt.cluster]) {
              let ct = centroids[pt.cluster];
              p.stroke(clusterColors[pt.cluster % clusterColors.length] + '22'); // highly transparent tracking line
              p.strokeWeight(1);
              p.line(pt.x, pt.y, ct.x, ct.y);
            }
          });
        }

        // Render Data Matrix Vector Scatter Points
        dataPoints.forEach(pt => {
          p.noStroke();
          if (pt.cluster === -1) {
            p.fill('#4e4e5a'); // Unassigned data points start out as muted grey
          } else {
            p.fill(clusterColors[pt.cluster % clusterColors.length]);
          }
          p.ellipse(pt.x, pt.y, 7, 7);
        });

        // Render Centroid Anchor Modules
        centroids.forEach((ct, idx) => {
          p.fill(clusterColors[idx % clusterColors.length]);
          p.stroke('#ffffff');
          p.strokeWeight(2.5);
          p.push();
          p.translate(ct.x, ct.y);
          // Draw star/cross vector representation for the cluster core centroid anchor
          p.rect(-6, -6, 12, 12, 2);
          p.pop();
        });
      };

      // Trigger automatic shuffle if student clicks the layout canvas viewport directly
      p.mousePressed = () => {
        if (p.mouseX > 0 && p.mouseX < p.width && p.mouseY > 0 && p.mouseY < p.height) {
          generateDataset();
        }
      };
    };

    p5Instance = new p5(sketch, container);
    return () => { isMounted = false; if (p5Instance) p5Instance.remove(); };
  }, [kClusters, datasetType]);

  return (
    <div ref={containerRef} style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '22px' }}>
      
      {/* Hyperparameter Clustering Control Dashboard */}
      <div style={{ background: '#16161a', padding: '22px', borderRadius: '10px', border: '1px solid #2a2a32', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px' }}>
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
            <span style={{ fontSize: '11px', color: '#aaabb8', fontWeight: 'bold', textTransform: 'uppercase' }}>Target Cluster Counts (K)</span>
            <span style={{ fontSize: '12px', color: '#a855f7', fontWeight: 'bold' }}>{kClusters} Centroids</span>
          </div>
          <input type="range" min="2" max="5" value={kClusters} onChange={(e) => setKClusters(Number(e.target.value))} style={{ width: '100%', accentColor: '#a855f7', cursor: 'pointer' }} />
          <span style={{ fontSize: '10px', color: '#666673', display: 'block', marginTop: '2px' }}>Sets the number of groupings the algorithm tries to find.</span>
        </div>

        <div>
          <label style={{ fontSize: '11px', color: '#aaabb8', display: 'block', marginBottom: '6px', fontWeight: 'bold', textTransform: 'uppercase' }}>Dataset Vector Presets</label>
          <div style={{ display: 'flex', gap: '6px' }}>
            {['clusters', 'lines', 'noise'].map((type) => (
              <button
                key={type} onClick={() => setDatasetType(type)}
                style={{
                  flex: '1', padding: '8px 10px', borderRadius: '6px', border: '1px solid', fontSize: '11px', fontWeight: 'bold', cursor: 'pointer', textTransform: 'capitalize', transition: 'all 0.15s',
                  backgroundColor: datasetType === type ? '#2a2a32' : '#121216',
                  borderColor: datasetType === type ? '#3b82f6' : '#2a2a32',
                  color: datasetType === type ? '#ffffff' : '#aaabb8'
                }}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label style={{ fontSize: '11px', color: '#aaabb8', display: 'block', marginBottom: '6px', fontWeight: 'bold', textTransform: 'uppercase' }}>Engine Processing Controls</label>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              onClick={() => setIsAutoPlay(!isAutoPlay)}
              style={{
                flex: '1', padding: '10px', borderRadius: '6px', border: 'none', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer',
                backgroundColor: isAutoPlay ? 'rgba(234, 179, 8, 0.15)' : '#2a2a32', color: isAutoPlay ? '#eab308' : '#aaabb8', border: '1px solid #2a2a32'
              }}
            >
              {isAutoPlay ? "⏸️ Pause Autoplay" : "▶️ Enable Autoplay"}
            </button>
            
            {!isAutoPlay && (
              <button
                onClick={() => triggerManualStepRef.current && triggerManualStepRef.current()}
                disabled={isConverged}
                style={{
                  flex: '1', padding: '10px', borderRadius: '6px', border: 'none', fontWeight: 'bold', fontSize: '12px', cursor: isConverged ? 'not-allowed' : 'pointer',
                  backgroundColor: '#2563eb', color: '#ffffff', opacity: isConverged ? 0.3 : 1
                }}
              >
                ⚡ Single Step
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Primary Simulator Panel split wrapper */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px', alignItems: 'stretch' }}>
        
        {/* Render Viewport Console */}
        <div style={{ border: '1px solid #2a2a32', borderRadius: '10px', overflow: 'hidden', backgroundColor: '#121216', display: 'flex', flexDirection: 'column' }}>
          <div style={{ backgroundColor: '#16161a', padding: '12px 20px', fontSize: '11px', color: '#aaabb8', fontWeight: 'bold', borderBottom: '1px solid #2a2a32', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>🪐 SCATTER DATA SPACE ARRAY CONSOLE</span>
            {isConverged && <span style={{ background: 'rgba(16, 185, 129, 0.15)', color: '#10b981', padding: '2px 8px', borderRadius: '4px', fontSize: '9px', fontWeight: '900' }}>🌟 CONVERGED</span>}
          </div>
          <div ref={canvasRef} style={{ width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '15px 0', background: '#0d0d11' }}></div>
        </div>

        {/* Live Vector Error Cost Analytics Monitor */}
        <div style={{ background: '#16161a', border: '1px solid #2a2a32', borderRadius: '10px', padding: '20px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontSize: '11px', color: '#666673', textTransform: 'uppercase', fontWeight: 'bold', borderBottom: '1px solid #2a2a32', paddingBottom: '8px', marginBottom: '15px' }}>
              📊 Expectation-Maximization Mathematical Core
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#121216', padding: '12px 16px', borderRadius: '6px' }}>
                <span style={{ fontSize: '12px', color: '#aaabb8' }}>Current Mathematical Iteration:</span>
                <span style={{ fontSize: '16px', color: '#ffffff', fontWeight: 'bold', fontFamily: 'monospace' }}>Step {iteration}</span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', background: '#121216', padding: '12px 16px', borderRadius: '6px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '12px', color: '#aaabb8' }}>Inertia / Error Variance (WCSS):</span>
                  <span style={{ fontSize: '15px', color: '#ef4444', fontWeight: 'bold', fontFamily: 'monospace' }}>{wcssMetric.toLocaleString()}</span>
                </div>
                <div style={{ width: '100%', height: '4px', background: '#1e1e26', borderRadius: '2px', overflow: 'hidden', marginTop: '4px' }}>
                  {/* Visual slider matching convergence cost variance */}
                  <div style={{ height: '100%', width: `${Math.min(100, (wcssMetric / 800000) * 100)}%`, background: '#ef4444', transition: 'width 0.4s' }}></div>
                </div>
                <span style={{ fontSize: '10px', color: '#666673', marginTop: '2px' }}>Within-Cluster Sum of Squares (WCSS) quantifies the distance between data vectors and their cluster center. The lower the WCSS, the better the fit!</span>
              </div>
            </div>
          </div>

          <div style={{ background: 'rgba(59, 130, 246, 0.05)', border: '1px dashed rgba(59, 130, 246, 0.2)', padding: '12px', borderRadius: '6px', marginTop: '15px' }}>
            <span style={{ fontSize: '11px', color: '#3b82f6', fontWeight: 'bold', display: 'block', marginBottom: '4px' }}>💡 Student Observe Challenge:</span>
            <p style={{ margin: '0', fontSize: '11px', color: '#aaabb8', lineHeight: '1.4' }}>
              Turn off Autoplay and set the preset to <strong>"lines"</strong>. Click inside the canvas viewport space to re-scramble the nodes. Click <strong>"Single Step"</strong> once: see all points get assigned to their nearest color grouping center. Click it again: watch the centroids instantly leap to the physical true mean center of those masses!
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}

/* ==========================================================================
   MODULE 10: GENERATIVE AI INTERFACE
   ========================================================================== */
function AiFallbackModule({ query }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [payload, setPayload] = useState({ explanation: '', svg: '' });
  const [doubt, setDoubt] = useState('');
  const [doubtMessages, setDoubtMessages] = useState([]);
  const [doubtLoading, setDoubtLoading] = useState(false);
  const doubtBottomRef = useRef(null);

  useEffect(() => {
    if (!query) return;
    if (!GEMINI_API_KEY) {
      setError('System Operational Alert: No background API runtime token detected inside the server context.');
      return;
    }
    const compileGraphicAsset = async () => {
      setLoading(true);
      setError('');
      setPayload({ explanation: '', svg: '' });
      setDoubtMessages([]);
      try {
        const targetEndpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`;
        const payloadSystemPrompt = `You are an elite academic robotics simulator and vector graphic compiler.
        A student has asked the following technical query: "${query}".
        
        Perform two actions:
        1. Write a maximum of ONE short sentence explaining the concept. Keep it extremely brief.
        2. Create a clean, comprehensive, highly visual raw SVG blueprint illustration that explicitly maps out the answer so the user doesn't need to read heavy text.
           - The SVG MUST look beautiful on a dark dashboard background (#121216).
           - Use rich neon accents: blues (#2563eb), greens (#10b981), or reds (#ef4444) for signaling wires, nodes, data fields, and vectors.
           - Ensure it contains a proper 'viewBox="0 0 800 380"' and scales fluidly using 'width="100%"'.
           - Use distinct labels, values, arrows, and block components inside the graphic itself to make it self-explanatory.

        CRITICAL OVERLAP PREVENTION RULES FOR SVG TEXT RENDERING:
        - NEVER merge separate math formulas or long strings of multi-part equivalence chains into a single horizontal block.
        - Break text blocks or equations down into individual lines with distinct vertical 'y' coordinates spaced at least 25px apart.
        - Position text cleanly in open space segments away from direct line vectors or intersection shapes to guarantee high visibility.

        You MUST respond exclusively with a valid JSON object structure following this schema exactly:
        {
          "explanation": "Your brief single-sentence explanation goes here.",
          "svg": "<svg viewBox=\\"0 0 800 380\\" width=\\"100%\\">...your elements...</svg>"
        }`;

        const backendResponse = await fetch(targetEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: payloadSystemPrompt }] }],
            generationConfig: { responseMimeType: "application/json" }
          })
        });
        if (!backendResponse.ok) throw new Error(`API Connection Fault: Status ${backendResponse.status}`);
        const data = await backendResponse.json();
        const parsedPayload = JSON.parse(data.candidates[0].content.parts[0].text);
        setPayload(parsedPayload);
      } catch (err) {
        console.error(err);
        setError('Compilation failure matching student intent. Verify local network pathways.');
      } finally {
        setLoading(false);
      }
    };
    const debounceTimer = setTimeout(() => { compileGraphicAsset(); }, 200);
    return () => clearTimeout(debounceTimer);
  }, [query]);

  useEffect(() => {
    doubtBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [doubtMessages]);

  const askDoubt = async () => {
    const question = doubt.trim();
    if (!question || doubtLoading) return;
    setDoubt('');
    setDoubtMessages(prev => [...prev, { role: 'user', text: question }]);
    setDoubtLoading(true);
    try {
      const targetEndpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`;
      const contextPrompt = `You are a helpful STEM tutor. A student was looking at a visual explanation of "${query}" and has a follow-up question.

Visual explanation shown to student: "${payload.explanation}"

Student's question: "${question}"

Answer clearly and concisely in plain text. Do NOT generate SVG or JSON. Just explain in simple, friendly language suitable for a student.`;

      const res = await fetch(targetEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: contextPrompt }] }]
        })
      });
      const data = await res.json();
      const answer = data.candidates[0].content.parts[0].text;
      setDoubtMessages(prev => [...prev, { role: 'assistant', text: answer }]);
    } catch (err) {
      setDoubtMessages(prev => [...prev, { role: 'assistant', text: 'Could not get a response. Please try again.' }]);
    } finally {
      setDoubtLoading(false);
    }
  };

  const handleReset = () => {
    setPayload({ explanation: '', svg: '' });
    setDoubtMessages([]);
    setDoubt('');
    setError('');
  };

  if (error) {
    return (
      <div style={{ background: '#16161a', padding: '40px', borderRadius: '8px', border: '1px solid #dc2626', textAlign: 'center', width: '100%', boxSizing: 'border-box' }}>
        <h4 style={{ color: '#dc2626', margin: '0 0 10px 0' }}>Pipeline Generation Aborted</h4>
        <p style={{ color: '#9ca3af', fontSize: '14px', margin: '0' }}>{error}</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div style={{ background: '#16161a', padding: '60px 40px', borderRadius: '8px', border: '1px solid #2a2a32', textAlign: 'center', width: '100%', boxSizing: 'border-box' }}>
        <div style={{ display: 'inline-block', width: '30px', height: '30px', border: '3px solid rgba(37, 99, 235, 0.2)', borderTopColor: '#2563eb', borderRadius: '50%', animation: 'spin 1s linear infinite', marginBottom: '15px' }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        <h4 style={{ margin: '0 0 5px 0', color: '#ffffff' }}>Compiling Vector Blueprints...</h4>
        <p style={{ color: '#aaabb8', fontSize: '13px', margin: '0' }}>Generating real-time interactive asset map schemas for: "{query}"</p>
      </div>
    );
  }

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {payload.svg && (
        <>
          {/* Visual output */}
          <div style={{ border: '1px solid #2a2a32', borderRadius: '8px', overflow: 'hidden', backgroundColor: '#121216', width: '100%' }}>
            <div style={{ backgroundColor: '#16161a', padding: '10px 20px', fontSize: '11px', color: '#aaabb8', fontWeight: 'bold', borderBottom: '1px solid #2a2a32', textTransform: 'uppercase', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>AI Graphic Array Output Viewport</span>
              <button
                onClick={handleReset}
                style={{ padding: '4px 12px', background: '#2a2a32', border: '1px solid #3a3a42', borderRadius: '4px', color: '#aaabb8', fontSize: '11px', cursor: 'pointer', fontWeight: '600' }}
              >
                ✕ Clear & Search Again
              </button>
            </div>
            <div
              style={{ padding: '20px', width: '100%', boxSizing: 'border-box', display: 'flex', justifyContent: 'center', alignItems: 'center' }}
              dangerouslySetInnerHTML={{ __html: payload.svg }}
            />
          </div>

          {/* Explanation */}
          {payload.explanation && (
            <div style={{ background: '#16161a', padding: '20px 25px', borderRadius: '8px', border: '1px solid #2a2a32' }}>
              <p style={{ margin: '0', fontSize: '14px', color: '#aaabb8', lineHeight: '1.5' }}>{payload.explanation}</p>
            </div>
          )}

          {/* Follow-up doubt section */}
          <div style={{ background: '#16161a', borderRadius: '8px', border: '1px solid #2a2a32', overflow: 'hidden' }}>
            <div style={{ padding: '12px 20px', borderBottom: '1px solid #2a2a32', background: '#1f1f26' }}>
              <span style={{ color: '#ffffff', fontWeight: '700', fontSize: '13px' }}>💬 Ask a doubt about this visual</span>
            </div>

            {/* Chat history */}
            {doubtMessages.length > 0 && (
              <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '300px', overflowY: 'auto' }}>
                {doubtMessages.map((msg, i) => (
                  <div key={i} style={{ display: 'flex', justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start' }}>
                    <div style={{
                      maxWidth: '85%', padding: '10px 14px', borderRadius: '8px', fontSize: '13px', lineHeight: '1.6',
                      background: msg.role === 'user' ? '#2563eb' : '#0f0f12',
                      color: '#ffffff',
                      border: msg.role === 'assistant' ? '1px solid #2a2a32' : 'none',
                    }}>
                      {msg.role === 'assistant' ? (
                        <div style={{ whiteSpace: 'pre-wrap' }}
                          dangerouslySetInnerHTML={{ __html: msg.text
                            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                            .replace(/\*(.*?)\*/g, '<em>$1</em>')
                            .replace(/^### (.*?)$/gm, '<div style="color:#f59e0b;font-weight:700;margin:10px 0 4px 0">$1</div>')
                            .replace(/^## (.*?)$/gm, '<div style="color:#ffffff;font-weight:700;margin:12px 0 6px 0;font-size:14px">$1</div>')
                            .replace(/^- (.*?)$/gm, '<div style="padding-left:12px;margin:3px 0">• $1</div>')
                            .replace(/`(.*?)`/g, '<code style="background:#1f1f26;padding:2px 6px;border-radius:3px;font-family:monospace;color:#10b981">$1</code>')
                          }}
                        />
                      ) : msg.text}
                    </div>
                  </div>
                ))}
                {doubtLoading && (
                  <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
                    <div style={{ padding: '10px 14px', background: '#0f0f12', border: '1px solid #2a2a32', borderRadius: '8px', color: '#666673', fontSize: '13px' }}>Thinking...</div>
                  </div>
                )}
                <div ref={doubtBottomRef} />
              </div>
            )}

            {/* Input */}
            <div style={{ padding: '12px 16px', borderTop: doubtMessages.length > 0 ? '1px solid #2a2a32' : 'none', display: 'flex', gap: '10px' }}>
              <input
                type="text"
                value={doubt}
                onChange={e => setDoubt(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && askDoubt()}
                placeholder="e.g. What does the blue arrow mean?"
                style={{ flex: 1, padding: '10px 14px', background: '#0f0f12', border: '1px solid #2a2a32', borderRadius: '6px', color: '#ffffff', fontSize: '13px', outline: 'none' }}
              />
              <button
                onClick={askDoubt}
                disabled={doubtLoading}
                style={{ padding: '10px 18px', background: doubtLoading ? '#2a2a32' : '#2563eb', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: '700', cursor: doubtLoading ? 'default' : 'pointer', fontSize: '13px' }}
              >
                Ask
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

// Sub-component: renders one visual card with optional delete button
function VisualCard({ visual, onDelete, isFresh }) {
  return (
    <div style={{ border: `1px solid ${isFresh ? '#f59e0b' : '#2a2a32'}`, borderRadius: '8px', overflow: 'hidden', backgroundColor: '#121216' }}>
      <div style={{ backgroundColor: '#16161a', padding: '10px 20px', borderBottom: '1px solid #2a2a32', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <span style={{ fontSize: '12px', color: '#f59e0b', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            {visual.query}
          </span>
          {visual.createdAt && (
            <span style={{ fontSize: '10px', color: '#666673', marginLeft: '10px' }}>{visual.createdAt}</span>
          )}
        </div>
        {onDelete && (
          <button
            onClick={onDelete}
            style={{ padding: '5px 12px', background: 'transparent', border: '1px solid #ef4444', borderRadius: '4px', color: '#ef4444', fontSize: '11px', fontWeight: '600', cursor: 'pointer' }}
          >
            Delete
          </button>
        )}
      </div>
      <div style={{ padding: '20px', width: '100%', boxSizing: 'border-box' }}
        dangerouslySetInnerHTML={{ __html: visual.svg }}
      />
      {visual.explanation && (
        <div style={{ background: '#16161a', padding: '14px 20px', borderTop: '1px solid #2a2a32' }}>
          <p style={{ margin: 0, color: '#aaabb8', fontSize: '13px', lineHeight: '1.6' }}>
            <span style={{ color: '#f59e0b', fontWeight: '700', marginRight: '8px' }}>▸</span>
            {visual.explanation}
          </p>
        </div>
      )}
    </div>
  );
}

function SessionDashboard() {
  const [files, setFiles] = useState([]);
  const [lastRefresh, setLastRefresh] = useState('Connecting...');
  const [deletingFile, setDeletingFile] = useState(null);

  const fetchFiles = async () => {
    try {
      const res = await fetch('/api/files');
      const data = await res.json();
      // Only show study guides (not assignments) here
      const guides = (data.files || []).filter(f => !f.filename.toLowerCase().includes('assignment'));
      setFiles(guides);
      setLastRefresh(new Date().toLocaleTimeString());
    } catch {
      setLastRefresh('Backend offline');
    }
  };

  useEffect(() => {
    fetchFiles();
    const interval = setInterval(fetchFiles, 2500);
    return () => clearInterval(interval);
  }, []);

  const handleDelete = async (filename) => {
    setDeletingFile(filename);
    try {
      await fetch(`/api/files/${encodeURIComponent(filename)}`, { method: 'DELETE' });
      setFiles(prev => prev.filter(f => f.filename !== filename));
    } catch {
      alert('Could not delete file. Make sure EchoLearn is running.');
    } finally {
      setDeletingFile(null);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', width: '100%' }}>
      <div style={{ background: '#16161a', padding: '20px', borderRadius: '8px', border: '1px solid #2a2a32' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h3 style={{ margin: 0, color: '#ffffff', fontSize: '16px', fontWeight: '700' }}>
            📚 Study Guides
          </h3>
          <span style={{ fontSize: '11px', color: '#666673' }}>Last sync: {lastRefresh}</span>
        </div>

        {files.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px', color: '#666673', fontSize: '13px', border: '1px dashed #2a2a32', borderRadius: '6px' }}>
            No study guides yet. Run EchoLearn with a Zoom recording to generate one.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {files.map((file, i) => (
              <div key={i} style={{ background: '#0f0f12', padding: '16px 20px', borderRadius: '6px', border: '1px solid #2a2a32', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ color: '#ffffff', fontWeight: '600', fontSize: '14px', marginBottom: '3px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    📄 {file.title}
                  </div>
                  <div style={{ color: '#666673', fontSize: '11px' }}>Study Guide PDF</div>
                </div>
                <div style={{ display: 'flex', gap: '8px', flexShrink: 0 }}>
                  <a
                    href={`http://localhost:8000/static/${file.filename}`}
                    target="_blank"
                    rel="noreferrer"
                    style={{ padding: '7px 14px', background: '#2563eb', color: '#fff', borderRadius: '5px', fontSize: '12px', fontWeight: '600', textDecoration: 'none' }}
                  >
                    Open
                  </a>
                  <button
                    onClick={() => handleDelete(file.filename)}
                    disabled={deletingFile === file.filename}
                    style={{ padding: '7px 12px', background: 'transparent', color: deletingFile === file.filename ? '#666673' : '#ef4444', border: '1px solid', borderColor: deletingFile === file.filename ? '#666673' : '#ef4444', borderRadius: '5px', fontSize: '12px', fontWeight: '600', cursor: 'pointer' }}
                  >
                    {deletingFile === file.filename ? '...' : 'Delete'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function ChatCompanion() {
  const STORAGE_KEY = 'jl_chat_history';
  const defaultMessages = [{ role: 'assistant', text: 'Ask me anything about your last lesson. I have the study guide loaded as context.' }];

  const [messages, setMessages] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      return saved && saved.length > 0 ? saved : defaultMessages;
    } catch { return defaultMessages; }
  });
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const clearHistory = () => {
    setMessages(defaultMessages);
    localStorage.removeItem(STORAGE_KEY);
  };

  const send = async () => {
    const question = input.trim();
    if (!question || loading) return;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: question }]);
    setLoading(true);
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question }),
      });
      const data = await res.json();
      setMessages(prev => [...prev, { role: 'assistant', text: data.response || 'No response received.' }]);
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', text: 'Could not reach EchoLearn backend. Make sure it is running on port 8000.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '520px', background: '#16161a', borderRadius: '8px', border: '1px solid #2a2a32', overflow: 'hidden' }}>
      <div style={{ background: '#1f1f26', padding: '14px 20px', borderBottom: '1px solid #2a2a32', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <span style={{ color: '#ffffff', fontWeight: '700', fontSize: '14px' }}>💬 Lesson Chat</span>
          <span style={{ color: '#666673', fontSize: '11px', marginLeft: '10px' }}>Powered by your study guide</span>
        </div>
        <button
          onClick={clearHistory}
          style={{ padding: '5px 12px', background: 'transparent', border: '1px solid #3e3e4a', borderRadius: '5px', color: '#9ca3af', fontSize: '11px', fontWeight: '600', cursor: 'pointer' }}
        >
          Clear history
        </button>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {messages.map((msg, i) => (
          <div key={i} style={{ display: 'flex', justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start' }}>
            <div style={{
              maxWidth: '80%', padding: '10px 14px', borderRadius: '8px', fontSize: '13px', lineHeight: '1.5',
              background: msg.role === 'user' ? '#2563eb' : '#0f0f12',
              color: '#ffffff',
              border: msg.role === 'assistant' ? '1px solid #2a2a32' : 'none',
            }}>
            {msg.role === 'assistant' ? (
              <div style={{ whiteSpace: 'pre-wrap' }}
                dangerouslySetInnerHTML={{ __html: msg.text
                  .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                  .replace(/\*(.*?)\*/g, '<em>$1</em>')
                  .replace(/^### (.*?)$/gm, '<div style="color:#f59e0b;font-weight:700;margin:10px 0 4px 0;font-size:13px">$1</div>')
                  .replace(/^## (.*?)$/gm, '<div style="color:#ffffff;font-weight:700;margin:12px 0 6px 0;font-size:14px">$1</div>')
                  .replace(/^- (.*?)$/gm, '<div style="padding-left:12px;margin:3px 0">• $1</div>')
                  .replace(/^\d+\. (.*?)$/gm, '<div style="padding-left:12px;margin:3px 0">$&</div>')
                  .replace(/`(.*?)`/g, '<code style="background:#1f1f26;padding:2px 6px;border-radius:3px;font-family:monospace;color:#10b981">$1</code>')
                }}
              />
            ) : msg.text}
          </div>
          </div>
        ))}
        {loading && (
          <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
            <div style={{ padding: '10px 14px', background: '#0f0f12', border: '1px solid #2a2a32', borderRadius: '8px', color: '#666673', fontSize: '13px' }}>
              Thinking...
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <div style={{ padding: '12px 16px', borderTop: '1px solid #2a2a32', display: 'flex', gap: '10px' }}>
        <input
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && send()}
          placeholder="Ask about the lesson..."
          style={{ flex: 1, padding: '10px 14px', background: '#0f0f12', border: '1px solid #2a2a32', borderRadius: '6px', color: '#ffffff', fontSize: '13px', outline: 'none' }}
        />
        <button
          onClick={send}
          disabled={loading}
          style={{ padding: '10px 20px', background: loading ? '#2a2a32' : '#2563eb', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: '700', cursor: loading ? 'default' : 'pointer', fontSize: '13px' }}
        >
          Send
        </button>
      </div>
    </div>
  );
}

function AssignmentPanel() {
  const STORAGE_KEY = 'jl_assignments';
  const [status, setStatus] = useState('idle');
  const [assignments, setAssignments] = useState(() => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; }
    catch { return []; }
  });
  const [deletingFile, setDeletingFile] = useState(null);

  // Persist to localStorage whenever assignments change
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(assignments));
  }, [assignments]);

  const generate = async () => {
    setStatus('generating');
    try {
      const res = await fetch('/api/assignments/generate', { method: 'POST' });
      if (!res.ok) throw new Error();

      let attempts = 0;
      const poll = setInterval(async () => {
        attempts++;
        const filesRes = await fetch('/api/files');
        const data = await filesRes.json();
        const allAssignments = [...(data.files || []), ...(data.assignments || [])].filter(f => f.filename.toLowerCase().includes('assignment'));

        // Find new ones not already in our list
        const existingNames = assignments.map(a => a.filename);
        const newOnes = allAssignments.filter(f => !existingNames.includes(f.filename));

        if (newOnes.length > 0) {
          clearInterval(poll);
          setAssignments(prev => [...prev, ...newOnes]);
          setStatus('done');
        }
        if (attempts > 40) {
          clearInterval(poll);
          setStatus('error');
        }
      }, 3000);
    } catch {
      setStatus('error');
    }
  };

  const handleDelete = async (filename) => {
    setDeletingFile(filename);
    try {
      await fetch(`/api/files/${encodeURIComponent(filename)}`, { method: 'DELETE' });
      setAssignments(prev => prev.filter(a => a.filename !== filename));
    } catch {
      alert('Could not delete. Make sure EchoLearn is running.');
    } finally {
      setDeletingFile(null);
    }
  };

  return (
    <div style={{ background: '#16161a', padding: '24px', borderRadius: '8px', border: '1px solid #2a2a32' }}>
      <h3 style={{ margin: '0 0 6px 0', color: '#ffffff', fontSize: '15px', fontWeight: '700' }}>📝 Assignments</h3>
      <p style={{ margin: '0 0 20px 0', color: '#666673', fontSize: '12px' }}>
        Generated worksheets based on your study guide.
      </p>

      <button
        onClick={generate}
        disabled={status === 'generating'}
        style={{
          width: '100%', padding: '12px', borderRadius: '6px', border: 'none', fontWeight: '700', fontSize: '14px',
          cursor: status === 'generating' ? 'default' : 'pointer',
          background: status === 'generating' ? '#2a2a32' : '#10b981',
          color: '#ffffff', marginBottom: assignments.length > 0 ? '20px' : '0',
        }}
      >
        {status === 'generating' ? '⏳ Analysing gaps & generating...' : '⚡ Generate Assignment'}
      </button>

      {status === 'error' && (
        <div style={{ marginTop: '12px', padding: '12px 16px', background: '#0f0f12', borderRadius: '6px', border: '1px solid #dc2626', color: '#dc2626', fontSize: '12px' }}>
          Generation failed. Make sure a study guide exists and EchoLearn is running.
        </div>
      )}

      {assignments.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {assignments.map((file, i) => (
            <div key={i} style={{ padding: '14px 16px', background: '#0f0f12', borderRadius: '6px', border: '1px solid #10b981', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ color: '#10b981', fontWeight: '600', fontSize: '13px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  ✅ {file.title}
                </div>
                <div style={{ color: '#666673', fontSize: '11px', marginTop: '2px' }}>Assignment PDF</div>
              </div>
              <div style={{ display: 'flex', gap: '8px', flexShrink: 0 }}>
                <a
                  href={`http://localhost:8000/static/${file.filename}`}
                  target="_blank"
                  rel="noreferrer"
                  style={{ padding: '7px 14px', background: '#10b981', color: '#fff', borderRadius: '5px', fontSize: '12px', fontWeight: '600', textDecoration: 'none' }}
                >
                  Open
                </a>
                <button
                  onClick={() => handleDelete(file.filename)}
                  disabled={deletingFile === file.filename}
                  style={{ padding: '7px 12px', background: 'transparent', color: deletingFile === file.filename ? '#666673' : '#ef4444', border: '1px solid', borderColor: deletingFile === file.filename ? '#666673' : '#ef4444', borderRadius: '5px', fontSize: '12px', fontWeight: '600', cursor: 'pointer' }}
                >
                  {deletingFile === file.filename ? '...' : 'Delete'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function ModuleDoubtBar({ topic }) {
  const [doubt, setDoubt] = useState('');
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const ask = async () => {
    const question = doubt.trim();
    if (!question || loading) return;
    setDoubt('');
    setMessages(prev => [...prev, { role: 'user', text: question }]);
    setLoading(true);
    try {
      const targetEndpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`;
      const prompt = `You are a friendly STEM tutor helping a student who is currently studying "${topic.replace(/_/g, ' ')}".

The student has a follow-up doubt: "${question}"

Answer clearly and concisely in plain text. Do NOT generate SVG, JSON, or code unless specifically asked. Explain in simple, friendly language suitable for a student learning this topic for the first time.`;

      const res = await fetch(targetEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }]
        })
      });
      const data = await res.json();
      const answer = data.candidates[0].content.parts[0].text;
      setMessages(prev => [...prev, { role: 'assistant', text: answer }]);
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', text: 'Could not get a response. Please try again.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ marginTop: '45px', borderTop: '1px solid #2a2a32', paddingTop: '30px', width: '100%', boxSizing: 'border-box' }}>
      <div style={{ background: '#16161a', borderRadius: '8px', border: '1px solid #2a2a32', overflow: 'hidden' }}>
        <div style={{ padding: '12px 20px', borderBottom: '1px solid #2a2a32', background: '#1f1f26' }}>
          <span style={{ color: '#ffffff', fontWeight: '700', fontSize: '13px' }}>💬 Ask a Follow-Up Doubt</span>
          <span style={{ color: '#666673', fontSize: '11px', marginLeft: '10px' }}>Questions about this module answered in plain language</span>
        </div>

        {messages.length > 0 && (
          <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '320px', overflowY: 'auto' }}>
            {messages.map((msg, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start' }}>
                <div style={{
                  maxWidth: '85%', padding: '10px 14px', borderRadius: '8px', fontSize: '13px', lineHeight: '1.6',
                  background: msg.role === 'user' ? '#2563eb' : '#0f0f12',
                  color: '#ffffff',
                  border: msg.role === 'assistant' ? '1px solid #2a2a32' : 'none',
                }}>
                  {msg.role === 'assistant' ? (
                    <div style={{ whiteSpace: 'pre-wrap' }}
                      dangerouslySetInnerHTML={{ __html: msg.text
                        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                        .replace(/\*(.*?)\*/g, '<em>$1</em>')
                        .replace(/^### (.*?)$/gm, '<div style="color:#f59e0b;font-weight:700;margin:10px 0 4px 0">$1</div>')
                        .replace(/^## (.*?)$/gm, '<div style="color:#ffffff;font-weight:700;margin:12px 0 6px 0;font-size:14px">$1</div>')
                        .replace(/^- (.*?)$/gm, '<div style="padding-left:12px;margin:3px 0">• $1</div>')
                        .replace(/`(.*?)`/g, '<code style="background:#1f1f26;padding:2px 6px;border-radius:3px;font-family:monospace;color:#10b981">$1</code>')
                      }}
                    />
                  ) : msg.text}
                </div>
              </div>
            ))}
            {loading && (
              <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
                <div style={{ padding: '10px 14px', background: '#0f0f12', border: '1px solid #2a2a32', borderRadius: '8px', color: '#666673', fontSize: '13px' }}>Thinking...</div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>
        )}

        <div style={{ padding: '12px 16px', borderTop: messages.length > 0 ? '1px solid #2a2a32' : 'none', display: 'flex', gap: '10px' }}>
          <input
            type="text"
            value={doubt}
            onChange={e => setDoubt(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && ask()}
            placeholder="Type your doubt about this concept..."
            style={{ flex: 1, padding: '12px 16px', background: '#0f0f12', border: '1px solid #2a2a32', borderRadius: '6px', color: '#ffffff', fontSize: '13px', outline: 'none' }}
          />
          <button
            onClick={ask}
            disabled={loading}
            style={{ padding: '12px 24px', background: loading ? '#2a2a32' : '#2563eb', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: '700', cursor: loading ? 'default' : 'pointer', fontSize: '13px' }}
          >
            Ask
          </button>
        </div>
      </div>
    </div>
  );
}

export default App;