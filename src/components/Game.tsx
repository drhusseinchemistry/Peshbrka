import { useState, useEffect, useCallback } from 'react';
import { chemistryQuestions, Question } from '../data/questions';
import QuestionCard from './QuestionCard';
import TugWarVisual from './TugWarVisual';
import { socket } from '../services/socket';

interface GameProps {
  roomId: string;
  myTeam: 'blue' | 'red';
  playerName: string;
  team1Name: string;
  team2Name: string;
  onFinish: (winner: string) => void;
}

// Fisher-Yates shuffle
function shuffle<T>(array: T[]): T[] {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
}

export default function Game({ roomId, myTeam, playerName, team1Name, team2Name, onFinish }: GameProps) {
  const [ropePosition, setRopePosition] = useState(50); // 0 (Team 2 wins) to 100 (Team 1 wins)
  
  // Current questions
  const [q1, setQ1] = useState<Question | null>(null);
  const [q2, setQ2] = useState<Question | null>(null);
  
  // Pools of questions
  const [pool1, setPool1] = useState<Question[]>([]);
  const [pool2, setPool2] = useState<Question[]>([]);

  // Initialize pools on mount
  useEffect(() => {
    setPool1(shuffle([...chemistryQuestions]));
    setPool2(shuffle([...chemistryQuestions]));
  }, []);

  // Socket listeners
  useEffect(() => {
    socket.on('rope-updated', ({ newPosition }) => {
      setRopePosition(newPosition);
    });

    socket.on('game-finished', ({ winner }) => {
      onFinish(winner);
    });

    return () => {
      socket.off('rope-updated');
      socket.off('game-finished');
    };
  }, [onFinish]);

  // Pick next question for Team 1 (Blue/Right)
  const nextQ1 = useCallback(() => {
    setPool1(prev => {
      let nextPool = prev;
      if (nextPool.length === 0) {
        nextPool = shuffle([...chemistryQuestions]);
      }
      const [nextQuestion, ...remaining] = nextPool;
      setQ1(nextQuestion);
      return remaining;
    });
  }, []);

  // Pick next question for Team 2 (Red/Left)
  const nextQ2 = useCallback(() => {
    setPool2(prev => {
      let nextPool = prev;
      if (nextPool.length === 0) {
        nextPool = shuffle([...chemistryQuestions]);
      }
      const [nextQuestion, ...remaining] = nextPool;
      setQ2(nextQuestion);
      return remaining;
    });
  }, []);

  // Initial load of questions
  useEffect(() => {
    if (!q1 && pool1.length > 0) nextQ1();
  }, [pool1, q1, nextQ1]);

  useEffect(() => {
    if (!q2 && pool2.length > 0) nextQ2();
  }, [pool2, q2, nextQ2]);

  // Handle answers
  const handleAnswer1 = (isCorrect: boolean) => {
    // Only Blue can answer Q1
    if (myTeam !== 'blue') return;

    let newPos = ropePosition;
    // Team 1 (Blue/Left) pulls towards 0
    if (isCorrect) {
      newPos = Math.max(ropePosition - 8, 0);
    } else {
      newPos = Math.min(ropePosition + 4, 100);
    }
    setRopePosition(newPos);
    socket.emit('update-rope', { roomId, newPosition: newPos });
    setTimeout(nextQ1, 500);
  };

  const handleAnswer2 = (isCorrect: boolean) => {
    // Only Red can answer Q2
    if (myTeam !== 'red') return;

    let newPos = ropePosition;
    // Team 2 (Red/Right) pulls towards 100
    if (isCorrect) {
      newPos = Math.min(ropePosition + 8, 100);
    } else {
      newPos = Math.max(ropePosition - 4, 0);
    }
    setRopePosition(newPos);
    socket.emit('update-rope', { roomId, newPosition: newPos });
    setTimeout(nextQ2, 500);
  };

  // Check win condition
  useEffect(() => {
    if (ropePosition <= 5) {
      // Team 1 (Left) wins
      // Only host emits game over? Or both?
      // Let's rely on local check + server broadcast.
      // But to avoid duplicate emits, maybe only the winner emits?
      // Or just emit regardless, server handles it.
      if (myTeam === 'blue') {
          socket.emit('game-over', { roomId, winner: team1Name });
      }
      onFinish(team1Name); 
    } else if (ropePosition >= 95) {
      // Team 2 (Right) wins
      if (myTeam === 'red') {
          socket.emit('game-over', { roomId, winner: team2Name });
      }
      onFinish(team2Name); 
    }
  }, [ropePosition, onFinish, team1Name, team2Name, roomId, myTeam]);

  if (!q1 || !q2) {
    return (
      <div className="flex items-center justify-center h-screen text-white">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-white"></div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-gradient-to-b from-sky-400 to-green-500">
      
      {/* Top Section: Visuals & Score */}
      <div className="flex-none p-4 pb-0">
        <TugWarVisual 
          position={ropePosition} 
          team1Name={team1Name} 
          team2Name={team2Name} 
        />
      </div>

      {/* Game Area - Two Columns */}
      <div className="flex-1 grid grid-cols-2 gap-4 p-4 items-start overflow-y-auto">
        
        {/* Left Column (Team 1 - Blue) */}
        <div className="flex flex-col items-center w-full max-w-md mx-auto">
           <QuestionCard 
             question={q1} 
             onAnswer={handleAnswer1} 
             teamColor="blue" 
             disabled={myTeam !== 'blue'}
           />
           {myTeam !== 'blue' && <p className="text-white/70 text-sm mt-2">Waiting for opponent...</p>}
        </div>

        {/* Right Column (Team 2 - Red) */}
        <div className="flex flex-col items-center w-full max-w-md mx-auto">
           <QuestionCard 
             question={q2} 
             onAnswer={handleAnswer2} 
             teamColor="red" 
             disabled={myTeam !== 'red'}
           />
           {myTeam !== 'red' && <p className="text-white/70 text-sm mt-2">Waiting for opponent...</p>}
        </div>

      </div>
    </div>
  );
}
