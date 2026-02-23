import { motion } from 'motion/react';
import { Trophy } from 'lucide-react';

interface WinScreenProps {
  winnerName: string;
  onRestart: () => void;
}

export default function WinScreen({ winnerName, onRestart }: WinScreenProps) {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4 text-white text-center">
      <motion.div
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 260, damping: 20 }}
        className="bg-white/10 backdrop-blur-md p-12 rounded-3xl shadow-2xl border border-white/20 w-full max-w-md"
      >
        <div className="flex justify-center mb-8">
          <motion.div
            animate={{ rotate: [0, 10, -10, 0] }}
            transition={{ repeat: Infinity, duration: 2 }}
            className="bg-yellow-400 p-6 rounded-full shadow-lg"
          >
            <Trophy size={64} className="text-yellow-900" />
          </motion.div>
        </div>

        <h2 className="text-4xl font-bold mb-4 text-yellow-300">پیرۆزە!</h2>
        <p className="text-2xl mb-8">
          <span className="font-bold text-white">{winnerName}</span> سەرکەوتوو بوو
        </p>

        <button
          onClick={onRestart}
          className="w-full bg-white text-blue-600 font-bold py-4 rounded-xl shadow-lg hover:bg-gray-100 transition transform hover:scale-[1.02] active:scale-[0.98]"
        >
          دیسان یاری بکە
        </button>
      </motion.div>
    </div>
  );
}
