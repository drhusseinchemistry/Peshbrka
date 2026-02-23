/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import Lobby from './components/Lobby';
import Game from './components/Game';
import WinScreen from './components/WinScreen';
import VoiceChat from './components/VoiceChat';
import { socket } from './services/socket';

export type GameState = 'lobby' | 'playing' | 'finished';

function App() {
  const [gameState, setGameState] = useState<GameState>('lobby');
  const [team1Name, setTeam1Name] = useState('Team 1'); // Host (Blue)
  const [team2Name, setTeam2Name] = useState('Waiting...'); // Joiner (Red)
  const [winner, setWinner] = useState<string | null>(null);
  
  // Online state
  const [roomId, setRoomId] = useState('');
  const [myTeam, setMyTeam] = useState<'blue' | 'red'>('blue');
  const [playerName, setPlayerName] = useState('');

  useEffect(() => {
    socket.on('player-joined', ({ players }) => {
      const blue = players.find((p: any) => p.team === 'blue');
      const red = players.find((p: any) => p.team === 'red');
      if (blue) setTeam1Name(blue.name);
      if (red) setTeam2Name(red.name);
    });

    socket.on('game-ready', ({ players }) => {
       const blue = players.find((p: any) => p.team === 'blue');
       const red = players.find((p: any) => p.team === 'red');
       if (blue) setTeam1Name(blue.name);
       if (red) setTeam2Name(red.name);
    });

    return () => {
      socket.off('player-joined');
      socket.off('game-ready');
    };
  }, []);

  const handleJoin = (roomId: string, name: string, team: 'blue' | 'red') => {
    setRoomId(roomId);
    setPlayerName(name);
    setMyTeam(team);
    setTeam1Name(team === 'blue' ? name : 'Host'); // Temporary until update
    if (team === 'blue') setTeam2Name('Waiting...');
    else setTeam2Name(name); // If I'm red, I'm team 2
    
    setGameState('playing');
  };

  const handleGameFinish = (winningTeamName: string) => {
    setWinner(winningTeamName);
    setGameState('finished');
  };

  const handleRestart = () => {
    setGameState('lobby');
    setWinner(null);
    setRoomId('');
    window.location.reload();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-cyan-400 to-blue-600 font-sans text-slate-900 overflow-hidden">
      {gameState === 'lobby' && <Lobby onJoin={handleJoin} />}
      
      {gameState === 'playing' && (
        <>
          <Game
            roomId={roomId}
            myTeam={myTeam}
            playerName={playerName}
            team1Name={team1Name}
            team2Name={team2Name}
            onFinish={handleGameFinish}
          />
          <VoiceChat roomId={roomId} isInitiator={myTeam === 'blue'} />
        </>
      )}
      
      {gameState === 'finished' && (
        <WinScreen winnerName={winner || ''} onRestart={handleRestart} />
      )}
    </div>
  );
}

export default App;
