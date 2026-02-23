import { motion } from 'motion/react';
import { User, Users } from 'lucide-react';

interface TugWarVisualProps {
  position: number; // 0 to 100, 50 is center
  team1Name: string;
  team2Name: string;
}

export default function TugWarVisual({ position, team1Name, team2Name }: TugWarVisualProps) {
  // Calculate offset based on position (0-100)
  // 50 -> 0px
  // 0 -> -300px (left wins)
  // 100 -> 300px (right wins)
  // Adjust range as needed for visual balance
  const offset = (position - 50) * 6; 

  return (
    <div className="relative w-full h-64 flex items-center justify-center overflow-hidden bg-gradient-to-b from-sky-300/20 to-green-400/20 rounded-3xl border border-white/30 shadow-inner backdrop-blur-sm mb-6">
      
      {/* Background Elements (Clouds/Grass) could go here */}
      <div className="absolute bottom-0 w-full h-12 bg-green-500/30 blur-xl"></div>

      {/* Center Marker */}
      <div className="absolute top-0 bottom-0 left-1/2 w-0.5 border-l-2 border-dashed border-white/40 z-0"></div>

      {/* Rope Group */}
      <motion.div
        className="relative flex items-center z-10"
        animate={{ x: offset }}
        transition={{ type: "spring", stiffness: 120, damping: 15 }}
      >
        {/* Left Team (Blue/Team 1) */}
        <div className="flex flex-col items-center mx-4">
           <div className="bg-blue-500 p-3 rounded-full shadow-lg border-4 border-white">
             <Users size={32} className="text-white" />
           </div>
           <div className="mt-2 bg-blue-600/80 text-white text-xs px-2 py-1 rounded-full font-bold shadow-sm">
             {team1Name}
           </div>
        </div>

        {/* Rope */}
        <div className="h-4 w-64 bg-amber-700 rounded-full shadow-inner flex items-center justify-center relative overflow-hidden">
            {/* Rope texture */}
            <div className="absolute inset-0 opacity-30 bg-[repeating-linear-gradient(45deg,transparent,transparent_10px,#000_10px,#000_12px)]"></div>
            
            {/* Center Knot/Marker */}
            <div className="w-6 h-6 bg-yellow-400 rounded-full border-4 border-amber-800 shadow-md z-20 relative"></div>
        </div>

        {/* Right Team (Red/Team 2) */}
        <div className="flex flex-col items-center mx-4">
           <div className="bg-red-500 p-3 rounded-full shadow-lg border-4 border-white">
             <Users size={32} className="text-white" />
           </div>
           <div className="mt-2 bg-red-600/80 text-white text-xs px-2 py-1 rounded-full font-bold shadow-sm">
             {team2Name}
           </div>
        </div>
      </motion.div>

    </div>
  );
}
