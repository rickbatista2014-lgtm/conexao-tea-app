
import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';

type BabyWorld3DProps = {
    environment: string;
    outfit: string;
    sex: 'menino' | 'menina';
    ageDays: number;
};
function BabyModel({ ageDays }: { ageDays: number }) {
    const { scene } = useGLTF('/models/baby-character.glb');

    // O tamanho aumenta gradualmente conforme a idade.
    const idadeLimitada = Math.min(Math.max(ageDays, 1), 365);
    const tamanho = 2.8 + ((idadeLimitada - 1) / 364) * 1.2;

    return (
        <primitive
            object={scene}
            scale={tamanho}
            position={[0, -0.9, 0]}
        />
    );
}

export default function BabyWorld3D({
    environment,
    ageDays
}: BabyWorld3DProps) {
    const fundo =
        environment === 'cozinha' ? '#f5d9ae' :
        environment === 'banheiro' ? '#bce7f5' :
        environment === 'sala' ? '#d9c4f0' :
        environment === 'escola' ? '#f8dfa0' :
        environment === 'parque' ? '#b7e5b0' :
        '#f7dce8';

    return (
        <div className="w-full min-w-0 h-[520px] sm:h-[600px] lg:h-[680px] rounded-2xl overflow-hidden border border-pink-200">
            <Canvas camera={{ position: [0, 1.1, 10], fov: 40 }}>
                <color attach="background" args={[fundo]} />

                <ambientLight intensity={1.5} />

                <directionalLight
                    position={[3, 5, 5]}
                    intensity={2}
                />

                {/* Chão */}
                <mesh
                    rotation={[-Math.PI / 2, 0, 0]}
                    position={[0, -0.9, 0]}
                    receiveShadow
                >
                    <planeGeometry args={[12, 12]} />
                    <meshStandardMaterial color="#f2e5d8" />
                </mesh>

                {/* Parede */}
                <mesh position={[0, 1.2, -1.5]}>
                    <boxGeometry args={[8, 4.2, 0.15]} />
                    <meshStandardMaterial color={fundo} />
                </mesh>

                {/* Modelo verdadeiro do bebê */}
                <Suspense fallback={null}>
                    <BabyModel ageDays={ageDays} />
                </Suspense>
            </Canvas>
        </div>
    );
}
