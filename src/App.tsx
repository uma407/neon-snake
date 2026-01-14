import React, { useEffect, useRef, useState } from 'react';

// Game Constants
const GRID_SIZE = 20;
const TILE_SIZE = 20;
const COLS = 30; // 600px
const ROWS = 20; // 400px
const CANVAS_WIDTH = COLS * TILE_SIZE;
const CANVAS_HEIGHT = ROWS * TILE_SIZE;
const SPEED = 100;

type Point = { x: number, y: number };

const App: React.FC = () => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [snake, setSnake] = useState<Point[]>([{ x: 10, y: 10 }]);
    const [food, setFood] = useState<Point>({ x: 15, y: 10 });
    const [direction, setDirection] = useState<Point>({ x: 1, y: 0 }); // Moving Right
    const [score, setScore] = useState(0);
    const [gameOver, setGameOver] = useState(false);
    const [highScore, setHighScore] = useState(0);

    // Input Handling
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            switch (e.key) {
                case 'ArrowUp':
                    if (direction.y === 0) setDirection({ x: 0, y: -1 });
                    break;
                case 'ArrowDown':
                    if (direction.y === 0) setDirection({ x: 0, y: 1 });
                    break;
                case 'ArrowLeft':
                    if (direction.x === 0) setDirection({ x: -1, y: 0 });
                    break;
                case 'ArrowRight':
                    if (direction.x === 0) setDirection({ x: 1, y: 0 });
                    break;
                case ' ': // Restart
                case 'Enter': // Restart needs game over check typically, but space works
                    if (gameOver) restartGame();
                    break;
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [direction, gameOver]);

    // Game Loop
    useEffect(() => {
        if (gameOver) return;

        const moveSnake = () => {
            setSnake(prevSnake => {
                const newHead = {
                    x: prevSnake[0].x + direction.x,
                    y: prevSnake[0].y + direction.y
                };

                // Collision Check (Walls)
                if (
                    newHead.x < 0 || newHead.x >= COLS ||
                    newHead.y < 0 || newHead.y >= ROWS
                ) {
                    setGameOver(true);
                    return prevSnake;
                }

                // Collision Check (Self)
                if (prevSnake.some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
                    setGameOver(true);
                    return prevSnake;
                }

                const newSnake = [newHead, ...prevSnake];

                // Eat Food
                if (newHead.x === food.x && newHead.y === food.y) {
                    setScore(s => s + 10);
                    spawnFood(newSnake);
                } else {
                    newSnake.pop(); // Remove tail
                }

                return newSnake;
            });
        };

        const gameInterval = setInterval(moveSnake, SPEED);
        return () => clearInterval(gameInterval);
    }, [direction, food, gameOver]);

    // Helper: Spawn Food
    const spawnFood = (currentSnake: Point[]) => {
        let newFood;
        while (true) {
            newFood = {
                x: Math.floor(Math.random() * COLS),
                y: Math.floor(Math.random() * ROWS)
            };
            const isOnSnake = currentSnake.some(s => s.x === newFood!.x && s.y === newFood!.y);
            if (!isOnSnake) break;
        }
        setFood(newFood);
    };

    const restartGame = () => {
        setSnake([{ x: 10, y: 10 }]);
        setDirection({ x: 1, y: 0 });
        setScore(0);
        setGameOver(false);
        spawnFood([{ x: 10, y: 10 }]);
    };

    // Rendering
    useEffect(() => {
        const ctx = canvasRef.current?.getContext('2d');
        if (!ctx) return;

        // Clear Screen
        ctx.fillStyle = '#0a0a0a';
        ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

        // Draw Grid (Neon Style)
        ctx.strokeStyle = '#1a1a1a';
        ctx.lineWidth = 1;
        for (let x = 0; x <= CANVAS_WIDTH; x += TILE_SIZE) {
            ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, CANVAS_HEIGHT); ctx.stroke();
        }
        for (let y = 0; y <= CANVAS_HEIGHT; y += TILE_SIZE) {
            ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(CANVAS_WIDTH, y); ctx.stroke();
        }

        // Draw Food
        ctx.fillStyle = '#ff0055';
        ctx.shadowBlur = 15;
        ctx.shadowColor = '#ff0055';
        ctx.fillRect(food.x * TILE_SIZE, food.y * TILE_SIZE, TILE_SIZE - 2, TILE_SIZE - 2);
        ctx.shadowBlur = 0; // Reset

        // Draw Snake
        ctx.fillStyle = '#39ff14';
        ctx.shadowBlur = 15;
        ctx.shadowColor = '#39ff14';
        snake.forEach((segment, index) => {
            // Head is slightly different
            if (index === 0) ctx.fillStyle = '#ccffcc';
            else ctx.fillStyle = '#39ff14';

            ctx.fillRect(segment.x * TILE_SIZE, segment.y * TILE_SIZE, TILE_SIZE - 2, TILE_SIZE - 2);
        });
        ctx.shadowBlur = 0; // Reset

    }, [snake, food, gameOver]);

    // High Score Update
    useEffect(() => {
        if (score > highScore) setHighScore(score);
    }, [score]);

    return (
        <div className="flex flex-col items-center justify-center min-h-screen">
            <h1 className="text-4xl font-bold mb-4 neon-text tracking-widest">NEON SNAKE</h1>

            <div className="relative border-4 border-[#39ff14] rounded-lg neon-box overflow-hidden mb-6">
                <canvas
                    ref={canvasRef}
                    width={CANVAS_WIDTH}
                    height={CANVAS_HEIGHT}
                    className="block"
                />

                {gameOver && (
                    <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center text-white">
                        <h2 className="text-3xl font-bold text-red-500 mb-2">GAME OVER</h2>
                        <p className="text-xl mb-6">Final Score: {score}</p>
                        <button
                            onClick={restartGame}
                            className="px-6 py-2 bg-[#39ff14] text-black font-bold text-lg rounded hover:bg-white transition-colors"
                        >
                            PLAY AGAIN
                        </button>
                    </div>
                )}
            </div>

            <div className="flex gap-10 text-xl font-mono text-[#39ff14]">
                <p>SCORE: <span className="text-white">{score}</span></p>
                <p>BEST: <span className="text-white">{highScore}</span></p>
            </div>

            <p className="mt-8 text-gray-500 text-sm">Use Arrow Keys to Move</p>
        </div>
    );
};

export default App;
