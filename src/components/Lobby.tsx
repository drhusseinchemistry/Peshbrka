import { useState } from 'react';
import { motion } from 'motion/react';
import { Plus, LogIn } from 'lucide-react';
import { socket } from '../services/socket';

interface LobbyProps {
  onJoin: (roomId: string, playerName: string, team: 'blue' | 'red') => void;
}

export default function Lobby({ onJoin }: LobbyProps) {
  const [playerName, setPlayerName] = useState('');
  const [roomId, setRoomId] = useState('');
  const [mode, setMode] = useState<'menu' | 'create' | 'join'>('menu');

  const handleCreate = () => {
    if (!playerName) return alert('Please enter your name');
    socket.emit('create-room', { playerName });
    socket.once('room-created', ({ roomId, team }) => {
      onJoin(roomId, playerName, team);
    });
  };

  const handleJoin = () => {
    if (!playerName || !roomId) return alert('Please enter name and room ID');
    socket.emit('join-room', { roomId, playerName });
    
    // Remove previous listeners to avoid duplicates if user retries
    socket.off('joined-room-success');
    socket.off('error');

    socket.once('joined-room-success', ({ roomId, team }) => {
      onJoin(roomId, playerName, team);
    });
    socket.once('error', (msg: string) => alert(msg));
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4 text-white">
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-white/10 backdrop-blur-md p-8 rounded-3xl shadow-2xl border border-white/20 w-full max-w-md text-center"
      >
        <h1 className="text-3xl font-bold mb-6 font-serif">کێبڕکێی ئاوێتە کیمیاییەکان</h1>
        
        {mode === 'menu' && (
          <div className="space-y-4">
            <input
              type="text"
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              placeholder="ناوەکەت بنووسە"
              className="w-full px-4 py-3 rounded-xl bg-white/20 border border-white/10 text-center outline-none mb-4 placeholder-white/50"
              dir="rtl"
            />
            <button onClick={() => setMode('create')} className="w-full bg-blue-500 hover:bg-blue-600 py-3 rounded-xl flex items-center justify-center gap-2 font-bold transition transform hover:scale-[1.02]">
              <Plus size={20} /> دروستکردنی ژوور
            </button>
            <button onClick={() => setMode('join')} className="w-full bg-green-500 hover:bg-green-600 py-3 rounded-xl flex items-center justify-center gap-2 font-bold transition transform hover:scale-[1.02]">
              <LogIn size={20} /> چوونە ژوورەوە
            </button>
          </div>
        )}

        {mode === 'create' && (
          <div className="space-y-4">
            <p className="mb-4 text-lg">دروستکردنی ژوور بە ناوی <span className="font-bold text-yellow-300">{playerName}</span>...</p>
            <button onClick={handleCreate} className="w-full bg-yellow-500 hover:bg-yellow-600 py-3 rounded-xl font-bold transition transform hover:scale-[1.02]">
              دروستکردن
            </button>
            <button onClick={() => setMode('menu')} className="text-sm text-white/50 mt-4 hover:text-white">گەڕانەوە</button>
          </div>
        )}

        {mode === 'join' && (
          <div className="space-y-4">
            <input
              type="text"
              value={roomId}
              onChange={(e) => setRoomId(e.target.value.toUpperCase())}
              placeholder="کۆدی ژوور (نموونە: ABC123)"
              className="w-full px-4 py-3 rounded-xl bg-white/20 border border-white/10 text-center outline-none placeholder-white/50 uppercase tracking-widest font-mono"
            />
            <button onClick={handleJoin} className="w-full bg-green-500 hover:bg-green-600 py-3 rounded-xl font-bold transition transform hover:scale-[1.02]">
              چوونە ژوورەوە
            </button>
            <button onClick={() => setMode('menu')} className="text-sm text-white/50 mt-4 hover:text-white">گەڕانەوە</button>
          </div>
        )}
      </motion.div>
    </div>
  );
}
