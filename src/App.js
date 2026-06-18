import React, { useRef, useState, useEffect } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";

// 🎯 Ball Component
const Ball = ({ position, initialVelocity, gravity }) => {
  const ballRef = useRef();
  const [velocity, setVelocity] = useState(initialVelocity);
  const [color, setColor] = useState("orange"); // Default color
  const floorY = -4; // Floor position
  const bounds = 4; // Wall boundaries (cube)

  useFrame(() => {
    if (ballRef.current) {
      // Apply gravity
      velocity.y += gravity;

      // Move the ball
      ballRef.current.position.y += velocity.y;
      ballRef.current.position.x += velocity.x;
      ballRef.current.position.z += velocity.z;

      // Floor collision
      if (ballRef.current.position.y <= floorY) {
        ballRef.current.position.y = floorY;
        setVelocity((v) => ({ ...v, y: -v.y * 0.8 })); // Bounce with energy loss
        setColor(getRandomColor()); // Change color on bounce
      }

      // Wall collisions (X & Z boundaries)
      if (Math.abs(ballRef.current.position.x) >= bounds) {
        ballRef.current.position.x =
          Math.sign(ballRef.current.position.x) * bounds;
        setVelocity((v) => ({ ...v, x: -v.x * 0.8 }));
        setColor(getRandomColor());
      }
      if (Math.abs(ballRef.current.position.z) >= bounds) {
        ballRef.current.position.z =
          Math.sign(ballRef.current.position.z) * bounds;
        setVelocity((v) => ({ ...v, z: -v.z * 0.8 }));
        setColor(getRandomColor());
      }
    }
  });

  return (
    <mesh ref={ballRef} position={position}>
      <sphereGeometry args={[0.5, 32, 32]} />
      <meshStandardMaterial color={color} />
    </mesh>
  );
};

// 🧱 Floor and Walls
const Floor = () => (
  <mesh position={[0, -4.5, 0]} rotation={[-Math.PI / 2, 0, 0]}>
    <planeGeometry args={[20, 20]} />
    <meshStandardMaterial color="lightgray" />
  </mesh>
);

const Walls = () => {
  const wallMaterial = (
    <meshStandardMaterial color="gray" transparent opacity={0.3} />
  );
  return (
    <>
      {/* Back Wall */}
      <mesh position={[0, 0, -4.5]}>
        <boxGeometry args={[10, 10, 0.2]} />
        {wallMaterial}
      </mesh>
      {/* Front Wall */}
      <mesh position={[0, 0, 4.5]}>
        <boxGeometry args={[10, 10, 0.2]} />
        {wallMaterial}
      </mesh>
      {/* Left Wall */}
      <mesh position={[-4.5, 0, 0]}>
        <boxGeometry args={[0.2, 10, 10]} />
        {wallMaterial}
      </mesh>
      {/* Right Wall */}
      <mesh position={[4.5, 0, 0]}>
        <boxGeometry args={[0.2, 10, 10]} />
        {wallMaterial}
      </mesh>
    </>
  );
};

// 🌈 Random Color Generator
const getRandomColor = () => `hsl(${Math.random() * 360}, 100%, 50%)`;

// 🎯 Main App Component
export default function App() {
  const [balls, setBalls] = useState([
    { position: [0, 2, 0], initialVelocity: { x: 0.05, y: 0.2, z: 0.03 } },
  ]);
  const [gravity, setGravity] = useState(-0.005); // Default gravity

  // 🎲 Add New Random Ball
  const addBall = () => {
    const randomPos = [Math.random() * 6 - 3, 5, Math.random() * 6 - 3];
    const randomVel = {
      x: (Math.random() - 0.5) * 0.2,
      y: 0.1,
      z: (Math.random() - 0.5) * 0.2,
    };
    setBalls([...balls, { position: randomPos, initialVelocity: randomVel }]);
  };

  return (
    <>
      {/* Controls */}
      <div
        style={{
          position: "absolute",
          top: 20,
          left: 20,
          zIndex: 1,
          color: "white",
        }}
      >
        <button onClick={addBall} style={{ padding: "10px", margin: "5px" }}>
          🎲 Add Random Ball
        </button>
        <label>
          🌍 Gravity:
          <input
            type="range"
            min="-0.02"
            max="0"
            step="0.001"
            value={gravity}
            onChange={(e) => setGravity(parseFloat(e.target.value))}
            style={{ width: "150px", marginLeft: "10px" }}
          />
          {` ${gravity.toFixed(3)}`}
        </label>
      </div>

      {/* 3D Scene */}
      <Canvas style={{ height: "100vh", background: "skyblue" }}>
        <ambientLight intensity={0.5} />
        <directionalLight position={[5, 5, 5]} />

        {/* Render Balls */}
        {balls.map((ball, index) => (
          <Ball key={index} {...ball} gravity={gravity} />
        ))}

        <Floor />
        <Walls />

        <OrbitControls />
      </Canvas>
    </>
  );
}
